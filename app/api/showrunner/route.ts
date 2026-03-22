import { z } from 'zod'
import { NextRequest, NextResponse } from 'next/server'
import {
  DEFAULT_GEMINI_MODEL,
  generateGeminiJson,
  isGeminiConfigured,
} from '@/lib/server/gemini'

export const runtime = 'nodejs'

const ShowRundownSchema = z.object({
  episodeTitle: z.string().describe('A compelling episode title based on the topics discussed'),
  topics: z.array(z.object({
    id: z.string(),
    title: z.string().describe('Short topic title (3-6 words)'),
    talkingPoints: z.array(z.string()).describe('2-3 key talking points for this topic'),
    durationSeconds: z.number().describe('Duration in seconds for this topic segment'),
  })).describe('The main topics/segments for the episode, ordered logically'),
  currentInsight: z.string().describe('A real-time contextual insight or talking point based on what was just said'),
  suggestedTransition: z.string().nullable().describe('If appropriate, a suggested transition to the next topic'),
})

const InsightUpdateSchema = z.object({
  currentInsight: z.string().describe('A relevant insight, fact, or talking point that adds value to the current discussion'),
  detectedTopicIndex: z.number().nullable().describe('If the conversation has clearly moved to a different topic, the 0-based index of that topic. Null if still on the same topic.'),
  isQuoteWorthy: z.boolean().describe('True if something quotable, memorable, or clip-worthy was just said'),
  quoteText: z.string().nullable().describe('If isQuoteWorthy is true, the exact quotable text. Otherwise null.'),
  suggestedTransition: z.string().nullable().describe('If there is a natural pause or topic has been thoroughly covered, suggest a smooth transition. Otherwise null.'),
})

const DEFAULT_SEGMENT_DURATION_SECONDS = 20
const SHOWRUNNER_MODEL = process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL
const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'about',
  'are',
  'as',
  'at',
  'be',
  'by',
  'cover',
  'covering',
  'discuss',
  'discussing',
  'for',
  'from',
  'how',
  'in',
  'into',
  'is',
  'it',
  'just',
  'of',
  'on',
  'or',
  'that',
  'team',
  'the',
  'their',
  'this',
  'talking',
  'to',
  'we',
  'with',
  'you',
  'your',
])
const FALLBACK_TOPIC_TITLES = [
  'Audience Setup',
  'Core Workflow',
  'Key Decisions',
  'Closing Takeaways',
]

const ShowRundownJsonSchema = {
  type: 'object',
  properties: {
    episodeTitle: {
      type: 'string',
      description: 'A compelling episode title based on the topics discussed.',
    },
    topics: {
      type: 'array',
      description: 'The main topics or segments for the episode, ordered logically.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: {
            type: 'string',
            description: 'Short topic title, ideally 3 to 6 words.',
          },
          talkingPoints: {
            type: 'array',
            description: 'Two to three concrete talking points for the topic.',
            items: { type: 'string' },
          },
          durationSeconds: {
            type: 'number',
            description: 'Duration in seconds for this topic segment.',
          },
        },
        required: ['id', 'title', 'talkingPoints', 'durationSeconds'],
        additionalProperties: false,
      },
    },
    currentInsight: {
      type: 'string',
      description: 'A real-time contextual insight or talking point based on what was just said.',
    },
    suggestedTransition: {
      type: ['string', 'null'],
      description: 'If appropriate, a suggested transition to the next topic.',
    },
  },
  required: ['episodeTitle', 'topics', 'currentInsight', 'suggestedTransition'],
  additionalProperties: false,
} as const

const InsightUpdateJsonSchema = {
  type: 'object',
  properties: {
    currentInsight: {
      type: 'string',
      description: 'A relevant insight, fact, or talking point that adds value to the current discussion.',
    },
    detectedTopicIndex: {
      type: ['number', 'null'],
      description: 'The 0-based topic index if the conversation moved topics, otherwise null.',
    },
    isQuoteWorthy: {
      type: 'boolean',
      description: 'True if something quotable, memorable, or clip-worthy was said.',
    },
    quoteText: {
      type: ['string', 'null'],
      description: 'The quote if one was detected, otherwise null.',
    },
    suggestedTransition: {
      type: ['string', 'null'],
      description: 'A smooth transition if the current topic feels exhausted, otherwise null.',
    },
  },
  required: [
    'currentInsight',
    'detectedTopicIndex',
    'isQuoteWorthy',
    'quoteText',
    'suggestedTransition',
  ],
  additionalProperties: false,
} as const

function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function clip(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text
  }

  return `${text.slice(0, maxLength - 1).trimEnd()}...`
}

function getKeywordTokens(text: string): string[] {
  return normalizeText(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => (word.length > 2 || word === 'ai') && !STOP_WORDS.has(word))
}

function extractTopicTitles(transcript: string): string[] {
  const clauses = normalizeText(transcript)
    .split(/[\n.!?;:]+|,\s+|\s+(?:and|but|so|because|then)\s+/i)
    .map((clause) => clause.trim())
    .filter(Boolean)

  const derivedTitles = clauses
    .map((clause) => {
      const title = toTitleCase(getKeywordTokens(clause).slice(0, 3).join(' '))
      return title.length >= 4 ? title : ''
    })
    .filter(Boolean)

  const topics = Array.from(new Set(derivedTitles))

  for (const fallbackTitle of FALLBACK_TOPIC_TITLES) {
    if (topics.length >= 4) {
      break
    }

    topics.push(fallbackTitle)
  }

  return topics.slice(0, 4)
}

function buildEpisodeTitle(topicTitles: string[]): string {
  const subjects = topicTitles.filter((title) => title !== 'Introduction').slice(0, 3)

  if (subjects.length === 0) {
    return 'Live Show Rundown'
  }

  if (subjects.length === 1) {
    return `Inside ${subjects[0]}`
  }

  if (subjects.length === 2) {
    return `Inside ${subjects[0]} and ${subjects[1]}`
  }

  return `Inside ${subjects[0]}, ${subjects[1]}, and ${subjects[2]}`
}

function buildTalkingPoints(topicTitle: string, transcript: string, isIntro: boolean): string[] {
  if (isIntro) {
    return [
      'Set the context for the conversation and who it is for.',
      'Preview the major segments and the audience takeaway.',
      'Establish the pace and tone for the show.',
    ]
  }

  const focus = topicTitle.toLowerCase()
  const transcriptSummary = clip(normalizeText(transcript), 120)

  return [
    `Explain why ${focus} matters right now.`,
    `Share one concrete example, workflow, or lesson tied to ${focus}.`,
    `Use this segment to connect back to the broader theme: ${transcriptSummary || 'keep the show cohesive.'}`,
  ]
}

function buildFallbackRundown(transcript: string) {
  const derivedTopicTitles = extractTopicTitles(transcript)
  const topicTitles = ['Introduction', ...derivedTopicTitles].slice(0, 5)

  return ShowRundownSchema.parse({
    episodeTitle: buildEpisodeTitle(topicTitles),
    topics: topicTitles.map((title, index) => ({
      id: `topic-${index + 1}`,
      title,
      talkingPoints: buildTalkingPoints(title, transcript, index === 0),
      durationSeconds: DEFAULT_SEGMENT_DURATION_SECONDS,
    })),
    currentInsight: clip(
      `Anchor the segment in a concrete example and keep the discussion pointed toward ${derivedTopicTitles[0]?.toLowerCase() ?? 'a clear audience takeaway'}.`,
      220,
    ),
    suggestedTransition: derivedTopicTitles[0]
      ? `After the introduction, move straight into ${derivedTopicTitles[0]}.`
      : 'After the introduction, move into the core workflow.',
  })
}

function getLastSentence(text: string): string {
  const sentences = normalizeText(text)
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)

  return sentences.at(-1) ?? normalizeText(text)
}

function detectTopicShift(transcript: string, topics: Array<{ title: string }>, currentTopicIndex: number): number | null {
  const transcriptWords = new Set(getKeywordTokens(transcript))
  let bestMatch = { index: currentTopicIndex, score: 0 }

  topics.forEach((topic, index) => {
    const topicWords = getKeywordTokens(topic.title)
    const score = topicWords.reduce((total, word) => total + (transcriptWords.has(word) ? 1 : 0), 0)

    if (score > bestMatch.score) {
      bestMatch = { index, score }
    }
  })

  if (bestMatch.index === currentTopicIndex || bestMatch.score === 0) {
    return null
  }

  return bestMatch.index
}

function buildFallbackInsight(
  transcript: string,
  existingRundown?: { topics?: Array<{ id: string; title: string }> },
  currentTopicIndex = 0,
) {
  const currentTopicTitle = existingRundown?.topics?.[currentTopicIndex]?.title ?? 'the current segment'
  const detectedTopicIndex = existingRundown?.topics
    ? detectTopicShift(transcript, existingRundown.topics, currentTopicIndex)
    : null
  const quoteText = clip(getLastSentence(transcript), 180)
  const nextTopicIndex =
    detectedTopicIndex ?? (existingRundown?.topics && currentTopicIndex < existingRundown.topics.length - 1
      ? currentTopicIndex + 1
      : null)
  const nextTopicTitle =
    nextTopicIndex !== null ? existingRundown?.topics?.[nextTopicIndex]?.title ?? null : null
  const isQuoteWorthy =
    quoteText.split(/\s+/).length >= 10 || /["“”]|!/.test(transcript)

  return InsightUpdateSchema.parse({
    currentInsight: clip(
      `Keep ${currentTopicTitle.toLowerCase()} concrete: ${quoteText || 'ask for one example, one lesson, and one takeaway.'}`,
      220,
    ),
    detectedTopicIndex,
    isQuoteWorthy,
    quoteText: isQuoteWorthy ? quoteText : null,
    suggestedTransition:
      nextTopicTitle && (detectedTopicIndex !== null || transcript.length > 180)
        ? `Pivot into ${nextTopicTitle} by asking for one specific example or decision point.`
        : null,
  })
}

async function generateRundown(transcript: string) {
  if (!isGeminiConfigured()) {
    return buildFallbackRundown(transcript)
  }

  try {
    const parsed = await generateGeminiJson<z.infer<typeof ShowRundownSchema>>({
      model: SHOWRUNNER_MODEL,
      prompt: `You are an AI showrunner for a live podcast/demo. The host gave a brief opening statement about what they want to cover.

Create a structured show rundown:
- Episode title: Make it punchy and intriguing
- 4-6 topics based on what they mentioned
- First topic should be "Introduction" with durationSeconds: 20
- Each subsequent topic should have durationSeconds: 20 for demo pacing
- Each topic needs 2-3 concrete talking points

Think like a professional TV producer. Be concise but comprehensive.

Opening statement: "${transcript}"`,
      schema: ShowRundownJsonSchema,
      temperature: 0.4,
    })

    return ShowRundownSchema.parse(parsed)
  } catch (error) {
    console.error('[showrunner] Falling back to local rundown generation:', error)
    return buildFallbackRundown(transcript)
  }
}

async function generateInsight(
  transcript: string,
  existingRundown?: { topics?: Array<{ id: string; title: string }> },
  currentTopicIndex = 0,
) {
  if (!isGeminiConfigured()) {
    return buildFallbackInsight(transcript, existingRundown, currentTopicIndex)
  }

  try {
    const topicsList = existingRundown?.topics
      ?.map((topic, index) => `${index}: ${topic.title}`)
      .join('\n') ?? ''

    const parsed = await generateGeminiJson<z.infer<typeof InsightUpdateSchema>>({
      model: SHOWRUNNER_MODEL,
      prompt: `You are an AI showrunner for a live podcast. You're listening to the conversation in real time.
Your job is to be a helpful but unobtrusive producer whispering in the host's ear.

Current topic index: ${currentTopicIndex}
Topic list:
${topicsList}

Based on what was just said:
1. Provide a relevant insight, fact, or talking point that adds value. Keep it concise.
2. Detect if they naturally moved to a different topic by comparing against the topic list.
3. Flag if something quotable, memorable, funny, or insightful was said.
4. If the current topic feels exhausted, suggest a smooth transition.

Be helpful, not intrusive. Quality over quantity.

What was just said: "${transcript}"`,
      schema: InsightUpdateJsonSchema,
      temperature: 0.2,
    })

    return InsightUpdateSchema.parse(parsed)
  } catch (error) {
    console.error('[showrunner] Falling back to local insight generation:', error)
    return buildFallbackInsight(transcript, existingRundown, currentTopicIndex)
  }
}

export async function POST(request: NextRequest) {
  console.log('[v0] Showrunner API called')
  
  try {
    const { transcript, existingRundown, mode, currentTopicIndex } = await request.json()
    console.log('[v0] Mode:', mode, 'Transcript length:', transcript?.length)

    if (!transcript) {
      console.log('[v0] No transcript provided')
      return NextResponse.json(
        { error: 'No transcript provided' },
        { status: 400 }
      )
    }

    if (mode === 'build_rundown') {
      console.log('[v0] Building rundown from transcript:', transcript.substring(0, 100))
      const result = await generateRundown(transcript)

      console.log('[v0] Rundown generated:', JSON.stringify(result).substring(0, 200))
      return NextResponse.json({
        rundown: result,
        timestamp: Date.now(),
      })
    } 
    
    // Update mode - real-time insights
    else {
      const result = await generateInsight(
        transcript,
        existingRundown,
        currentTopicIndex ?? 0,
      )

      return NextResponse.json({
        insight: result,
        timestamp: Date.now(),
      })
    }
  } catch (error) {
    console.error('[v0] Showrunner error:', error)
    return NextResponse.json(
      { error: 'Failed to generate showrunner response', details: String(error) },
      { status: 500 }
    )
  }
}
