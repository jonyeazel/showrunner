'use client'

import { useState, useRef, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Video, VideoOff, Mic, MicOff, User, ArrowRight, Loader2 } from 'lucide-react'

export default function JoinPage() {
  const params = useParams()
  const router = useRouter()
  const code = params.code as string

  const [name, setName] = useState('')
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isAudioOn, setIsAudioOn] = useState(true)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // Get user media on mount
  useEffect(() => {
    async function getMedia() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        })
        setStream(mediaStream)
      } catch (err) {
        console.error('Failed to get media:', err)
        setError('Please allow camera and microphone access to join')
      }
    }
    getMedia()

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  // Set video source
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  // Toggle video
  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled
      })
      setIsVideoOn(!isVideoOn)
    }
  }

  // Toggle audio
  const toggleAudio = () => {
    if (stream) {
      stream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled
      })
      setIsAudioOn(!isAudioOn)
    }
  }

  // Handle join
  const handleJoin = async () => {
    if (!name.trim()) {
      setError('Please enter your name')
      return
    }

    setIsJoining(true)
    setError(null)

    // Simulate joining (in production, this would connect to a WebRTC room)
    await new Promise(resolve => setTimeout(resolve, 1500))

    // For demo, redirect to main page with guest params
    router.push(`/?guest=true&name=${encodeURIComponent(name)}&room=${code}`)
  }

  return (
    <div className="min-h-screen bg-[#f4f4f5] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-neutral-200 w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-neutral-900 px-6 py-4">
          <h1 className="text-lg font-semibold text-white">Join Show</h1>
          <p className="text-sm text-neutral-400">
            Room Code: <span className="font-mono tracking-wider">{code}</span>
          </p>
        </div>

        {/* Video preview */}
        <div className="p-6">
          <div className="relative aspect-video bg-neutral-100 rounded-xl overflow-hidden mb-6">
            {stream && isVideoOn ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-400">
                <div className="w-16 h-16 rounded-full bg-neutral-200 flex items-center justify-center mb-2">
                  <User className="w-8 h-8" />
                </div>
                <span className="text-sm">Camera off</span>
              </div>
            )}

            {/* Media controls overlay */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              <button
                onClick={toggleVideo}
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
                  isVideoOn 
                    ? 'bg-neutral-900 text-white' 
                    : 'bg-red-500 text-white'
                )}
              >
                {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
              <button
                onClick={toggleAudio}
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
                  isAudioOn 
                    ? 'bg-neutral-900 text-white' 
                    : 'bg-red-500 text-white'
                )}
              >
                {isAudioOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Name input */}
          <div className="mb-6">
            <label className="text-sm font-medium text-neutral-700 mb-2 block">
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Join button */}
          <button
            onClick={handleJoin}
            disabled={isJoining || !stream}
            className={cn(
              'w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors',
              isJoining || !stream
                ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                : 'bg-neutral-900 text-white hover:bg-neutral-800'
            )}
          >
            {isJoining ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Joining...
              </>
            ) : (
              <>
                Join Show
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
