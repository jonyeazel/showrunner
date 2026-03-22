import 'server-only'

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta'

export const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash'
export const DEFAULT_GEMINI_AUDIO_MODEL =
  process.env.GEMINI_AUDIO_MODEL ?? DEFAULT_GEMINI_MODEL

type GeminiJsonSchema = {
  type: string | readonly string[]
  description?: string
  properties?: Record<string, GeminiJsonSchema>
  items?: GeminiJsonSchema
  required?: readonly string[]
  additionalProperties?: boolean
}

type GeminiPart =
  | { text: string }
  | {
      inlineData: {
        mimeType: string
        data: string
      }
    }

type GeminiGenerateContentResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string
      }>
    }
    finishReason?: string
  }>
  promptFeedback?: {
    blockReason?: string
  }
}

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY)
}

export function getGeminiConfigError() {
  return 'GEMINI_API_KEY not configured. Add it to your deployment environment.'
}

function getGeminiApiKey() {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error(getGeminiConfigError())
  }

  return apiKey
}

async function callGemini({
  model,
  parts,
  responseMimeType,
  responseJsonSchema,
  temperature,
}: {
  model: string
  parts: GeminiPart[]
  responseMimeType: string
  responseJsonSchema?: GeminiJsonSchema
  temperature?: number
}) {
  const response = await fetch(
    `${GEMINI_API_BASE}/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': getGeminiApiKey(),
      },
      body: JSON.stringify({
        contents: [
          {
            parts,
          },
        ],
        generationConfig: {
          responseMimeType,
          ...(responseJsonSchema ? { responseJsonSchema } : {}),
          ...(temperature !== undefined ? { temperature } : {}),
        },
      }),
    },
  )

  const responseText = await response.text()

  if (!response.ok) {
    throw new Error(`Gemini request failed (${response.status}): ${responseText}`)
  }

  const data = JSON.parse(responseText) as GeminiGenerateContentResponse
  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('\n')
    .trim()

  if (!text) {
    const reason = data.promptFeedback?.blockReason ?? data.candidates?.[0]?.finishReason ?? 'empty response'
    throw new Error(`Gemini returned no usable content (${reason}).`)
  }

  return text
}

export async function generateGeminiJson<T>({
  model = DEFAULT_GEMINI_MODEL,
  prompt,
  schema,
  additionalParts = [],
  temperature = 0.3,
}: {
  model?: string
  prompt: string
  schema: GeminiJsonSchema
  additionalParts?: GeminiPart[]
  temperature?: number
}) {
  const text = await callGemini({
    model,
    parts: [{ text: prompt }, ...additionalParts],
    responseMimeType: 'application/json',
    responseJsonSchema: schema,
    temperature,
  })

  return JSON.parse(text) as T
}

export async function transcribeAudioWithGemini({
  audioBase64,
  mimeType,
  model = DEFAULT_GEMINI_AUDIO_MODEL,
}: {
  audioBase64: string
  mimeType: string
  model?: string
}) {
  return generateGeminiJson<{ text: string }>({
    model,
    prompt: [
      'Generate a verbatim transcript of the spoken audio.',
      'Return only the spoken words with normal punctuation.',
      'If there is no discernible speech, return an empty string.',
    ].join(' '),
    schema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The verbatim transcript of the spoken audio.',
        },
      },
      required: ['text'],
      additionalProperties: false,
    },
    additionalParts: [
      {
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      },
    ],
    temperature: 0,
  })
}
