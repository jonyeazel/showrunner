import { NextRequest, NextResponse } from 'next/server'
import {
  getGeminiConfigError,
  isGeminiConfigured,
  transcribeAudioWithGemini,
} from '@/lib/server/gemini'

export const runtime = 'nodejs'

const MAX_INLINE_AUDIO_BYTES = 20 * 1024 * 1024

export async function POST(request: NextRequest) {
  console.log('[v0] Transcribe API called')
  
  try {
    const contentType = request.headers.get('content-type') ?? ''

    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        { error: 'Expected multipart/form-data with an audio field' },
        { status: 400 }
      )
    }

    const formData = await request.formData()
    const audioFile = formData.get('audio') as File

    if (!audioFile) {
      console.log('[v0] No audio file in request')
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      )
    }

    console.log('[v0] Audio file received:', audioFile.name, 'size:', audioFile.size)

    if (!isGeminiConfigured()) {
      console.error('[v0] GEMINI_API_KEY not set!')
      return NextResponse.json(
        { error: getGeminiConfigError() },
        { status: 503 }
      )
    }

    if (audioFile.size > MAX_INLINE_AUDIO_BYTES) {
      return NextResponse.json(
        { error: 'Audio chunk is too large for inline Gemini transcription.' },
        { status: 413 }
      )
    }

    const audioBuffer = Buffer.from(await audioFile.arrayBuffer())
    const mimeType = audioFile.type || 'audio/webm'

    console.log('[v0] Calling Gemini API for transcription...')
    const result = await transcribeAudioWithGemini({
      audioBase64: audioBuffer.toString('base64'),
      mimeType,
    })

    console.log('[v0] Transcription result:', result.text?.substring(0, 100))

    return NextResponse.json({
      text: result.text,
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error('[v0] Transcription error:', error)
    return NextResponse.json(
      { error: 'Failed to transcribe audio', details: String(error) },
      { status: 500 }
    )
  }
}
