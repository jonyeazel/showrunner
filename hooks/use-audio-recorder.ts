'use client'

import { useRef, useState, useCallback } from 'react'

interface UseAudioRecorderReturn {
  isRecording: boolean
  isListening: boolean
  startRecording: () => Promise<void>
  stopRecording: () => void
  getStream: () => MediaStream | null
}

interface UseAudioRecorderOptions {
  onTranscript: (text: string) => void
  transcribeInterval?: number // ms between transcription requests
}

export function useAudioRecorder({
  onTranscript,
  transcribeInterval = 5000,
}: UseAudioRecorderOptions): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false)
  const [isListening, setIsListening] = useState(false)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const sendAudioForTranscription = useCallback(async (audioBlob: Blob) => {
    console.log('[v0] sendAudioForTranscription called, blob size:', audioBlob.size)
    if (audioBlob.size < 1000) {
      console.log('[v0] Skipping tiny chunk')
      return
    }

    try {
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')

      console.log('[v0] Sending audio to /api/transcribe...')
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      })

      console.log('[v0] Transcribe response status:', response.status)
      if (response.ok) {
        const data = await response.json()
        console.log('[v0] Transcription result:', data)
        if (data.text && data.text.trim()) {
          console.log('[v0] Calling onTranscript with:', data.text.trim())
          onTranscript(data.text.trim())
        }
      } else {
        console.error('[v0] Transcribe API error:', await response.text())
      }
    } catch (error) {
      console.error('[v0] Transcription failed:', error)
    }
  }, [onTranscript])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        } 
      })
      
      streamRef.current = stream
      setIsListening(true)

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      })
      
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.start(1000) // Collect data every second
      setIsRecording(true)

      // Set up interval to send audio for transcription
      intervalRef.current = setInterval(async () => {
        if (chunksRef.current.length > 0) {
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
          chunksRef.current = [] // Clear chunks after sending
          await sendAudioForTranscription(audioBlob)
        }
      }, transcribeInterval)

    } catch (error) {
      console.error('Failed to start recording:', error)
      throw error
    }
  }, [sendAudioForTranscription, transcribeInterval])

  const stopRecording = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    setIsRecording(false)
    setIsListening(false)
    chunksRef.current = []
  }, [])

  const getStream = useCallback(() => streamRef.current, [])

  return {
    isRecording,
    isListening,
    startRecording,
    stopRecording,
    getStream,
  }
}
