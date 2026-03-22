'use client'

// AI Showrunner - Live podcast production assistant
import { useCallback, useRef, useState, useEffect } from 'react'
import { MonolithView } from '@/components/showrunner/monolith-view'
import { MonolithControls } from '@/components/showrunner/monolith-controls'
import { RundownPanel } from '@/components/showrunner/rundown-panel'

import { useAudioRecorder } from '@/hooks/use-audio-recorder'
import type { ShowRundown, Topic, ViewMode, QuoteCapture, LayoutMode, RecordingData } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Check, Volume2, Clock, Layers, Square, Download, Play, XCircle } from 'lucide-react'

const VIEW_MODES: { mode: ViewMode; label: string }[] = [
  { mode: 'single', label: '1' },
  { mode: 'two', label: '2' },
  { mode: 'three', label: '3' },
  { mode: 'four', label: '4' },
  { mode: 'five', label: '5' },
  { mode: 'whiteboard', label: 'WB' },
  { mode: 'screenshare', label: 'SS' },
]

// Topic duration in seconds for demo (20 seconds per topic)
const TOPIC_DURATION = 20
const ROOM_CODE_STORAGE_KEY = 'showrunner-room-code'

function createInviteCode() {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase()
  return random.padEnd(6, 'X')
}

// Format time as MM:SS
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Audio level indicator component
function AudioLevelIndicator({ level, isActive }: { level: number; isActive: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2, 3, 4].map(i => (
        <div
          key={i}
          className={cn(
            'w-1 rounded-full transition-all duration-75',
            isActive && level > i * 20 ? 'bg-green-500' : 'bg-neutral-300',
          )}
          style={{
            height: isActive ? `${8 + (level > i * 20 ? (level - i * 20) * 0.3 : 0)}px` : '4px',
          }}
        />
      ))}
    </div>
  )
}

// Post-recording screen with download
function PostRecordingScreen({
  recordingData,
  rundown,
  onClose,
  onNewRecording,
}: {
  recordingData: RecordingData
  rundown: ShowRundown | null
  onClose: () => void
  onNewRecording: () => void
}) {
  const [isDownloading, setIsDownloading] = useState(false)
  const videoPreviewRef = useRef<HTMLVideoElement>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)

  // Create object URL for preview
  useEffect(() => {
    const url = URL.createObjectURL(recordingData.blob)
    setVideoUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [recordingData.blob])

  // Set video source
  useEffect(() => {
    if (videoPreviewRef.current && videoUrl) {
      videoPreviewRef.current.src = videoUrl
    }
  }, [videoUrl])

  const handleDownload = () => {
    setIsDownloading(true)
    
    const url = URL.createObjectURL(recordingData.blob)
    const a = document.createElement('a')
    a.href = url
    const date = new Date(recordingData.startTime)
    const filename = `showrunner-${date.toISOString().split('T')[0]}-${date.getHours()}${date.getMinutes()}.webm`
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    setTimeout(() => setIsDownloading(false), 1000)
  }

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000)
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl border border-neutral-200 w-full max-w-2xl mx-4 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-neutral-900">Recording Complete</h2>
              <p className="text-sm text-neutral-500 mt-1">
                {rundown?.episodeTitle || 'Your episode is ready to download'}
              </p>
            </div>
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
            >
              <XCircle className="w-5 h-5 text-neutral-400" />
            </button>
          </div>
        </div>

        {/* Video preview */}
        <div className="p-6">
          <div className="aspect-video bg-neutral-900 rounded-xl overflow-hidden mb-4">
            {videoUrl && (
              <video
                ref={videoPreviewRef}
                className="w-full h-full object-contain"
                controls
                playsInline
              />
            )}
          </div>

          {/* Recording stats */}
          <div className="flex items-center gap-6 text-sm text-neutral-600 mb-6">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Duration: {formatDuration(recordingData.duration)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span>Size: {formatFileSize(recordingData.blob.size)}</span>
            </div>
          </div>

          {/* Topics covered */}
          {rundown && rundown.topics.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-neutral-700 mb-2">Topics Covered</h3>
              <div className="flex flex-wrap gap-2">
                {rundown.topics.map((topic, i) => (
                  <span
                    key={topic.id}
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-medium',
                      topic.status === 'completed' 
                        ? 'bg-green-100 text-green-700'
                        : topic.status === 'active'
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-500'
                    )}
                  >
                    {i + 1}. {topic.title}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between gap-4">
          <button
            onClick={onNewRecording}
            className="px-4 py-2.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            New Recording
          </button>
          
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className={cn(
              'px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2',
              isDownloading
                ? 'bg-green-500 text-white'
                : 'bg-neutral-900 hover:bg-neutral-800 text-white'
            )}
          >
            {isDownloading ? (
              <>
                <Check className="w-4 h-4" />
                Downloaded!
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download Episode
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// Show timer component
function ShowTimer({ startTime, isRecording }: { startTime: number | null; isRecording: boolean }) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!isRecording || !startTime) {
      setElapsed(0)
      return
    }

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [isRecording, startTime])

  if (!isRecording) return null

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-neutral-200 shadow-sm">
      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
      <Clock className="w-3.5 h-3.5 text-neutral-500" />
      <span className="text-sm font-mono text-neutral-700">{formatTime(elapsed)}</span>
    </div>
  )
}

export default function ShowrunnerPage() {
  // Core state
  const [rundown, setRundown] = useState<ShowRundown | null>(null)
  const [isBuilding, setIsBuilding] = useState(false)
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('single')
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('segmented')
  
  // Recording state for video capture
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([])
  const [showPostRecording, setShowPostRecording] = useState(false)
  const [recordingData, setRecordingData] = useState<RecordingData | null>(null)
  const [transcriptBuffer, setTranscriptBuffer] = useState('')
  const [hasBuiltRundown, setHasBuiltRundown] = useState(false)
  
  // Quote captures
  const [quotes, setQuotes] = useState<QuoteCapture[]>([])
  
  // Transition suggestion state
  const [transitionSuggestion, setTransitionSuggestion] = useState<string | null>(null)
  
  // Video stream state
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // Audio level state
  const [audioLevel, setAudioLevel] = useState(0)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)

// Recording start time for timer
  const [recordingStartTime, setRecordingStartTime] = useState<number | null>(null)
  
  // Topic timing - track when current topic started
  const [topicStartTime, setTopicStartTime] = useState<number | null>(null)
  const [inviteCode, setInviteCode] = useState('')
  const [inviteCopied, setInviteCopied] = useState(false)

  // Handle transcript from Whisper
  const handleTranscript = useCallback(async (text: string) => {
    console.log('[v0] handleTranscript called with:', text)
    const newBuffer = transcriptBuffer + ' ' + text
    setTranscriptBuffer(newBuffer)
    
    // Build initial rundown after 10 seconds of recording (check via recordingStartTime)
    const recordingDuration = recordingStartTime ? (Date.now() - recordingStartTime) / 1000 : 0
    console.log('[v0] Recording duration:', recordingDuration, 'seconds, buffer length:', newBuffer.trim().length, 'hasBuiltRundown:', hasBuiltRundown)
    
    if (!hasBuiltRundown && recordingDuration >= 10 && newBuffer.trim().length > 20) {
      console.log('[v0] Triggering rundown build!')
      setIsBuilding(true)
      
      try {
        const response = await fetch('/api/showrunner', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: newBuffer,
            mode: 'build_rundown',
          }),
        })

        console.log('[v0] API response status:', response.status)
        if (response.ok) {
          const data = await response.json()
          console.log('[v0] Rundown data received:', data)
          
          const topicsWithStatus: Topic[] = data.rundown.topics.map(
            (topic: Omit<Topic, 'status'>, index: number) => ({
              ...topic,
              status: index === 0 ? 'active' : 'upcoming',
            })
          )
          
          setRundown({
            ...data.rundown,
            topics: topicsWithStatus,
            quotes: [],
            detectedTopicIndex: null,
          })
          setHasBuiltRundown(true)
          setTopicStartTime(Date.now()) // Start topic timer
          setTranscriptBuffer('')
        } else {
          console.error('[v0] API error:', await response.text())
        }
      } catch (error) {
        console.error('[v0] Failed to build rundown:', error)
      } finally {
        setTimeout(() => setIsBuilding(false), 4000)
      }
    } 
    // Update insights for ongoing conversation
    else if (hasBuiltRundown && rundown) {
      try {
        const response = await fetch('/api/showrunner', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: text,
            existingRundown: rundown,
            mode: 'update_insights',
            currentTopicIndex,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          const insight = data.insight
          
          if (insight) {
            if (insight.currentInsight) {
              setRundown(prev => prev ? {
                ...prev,
                currentInsight: insight.currentInsight,
              } : null)
            }
            
            // Handle topic progression
            if (insight.detectedTopicIndex !== null && insight.detectedTopicIndex !== currentTopicIndex) {
              const newIndex = insight.detectedTopicIndex
              setCurrentTopicIndex(newIndex)
              
              setRundown(prev => {
                if (!prev) return null
                return {
                  ...prev,
                  topics: prev.topics.map((topic, i) => ({
                    ...topic,
                    status: i < newIndex ? 'completed' : i === newIndex ? 'active' : 'upcoming',
                  })),
                }
              })
            }
            
            // Handle quote capture
            if (insight.isQuoteWorthy && insight.quoteText) {
              const newQuote: QuoteCapture = {
                id: `quote-${Date.now()}`,
                text: insight.quoteText,
                timestamp: Date.now(),
                topicId: rundown.topics[currentTopicIndex]?.id || null,
              }
              setQuotes(prev => [...prev, newQuote])
            }
            
            // Handle transition suggestion
            if (insight.suggestedTransition) {
              setTransitionSuggestion(insight.suggestedTransition)
            }
          }
        }
      } catch (error) {
        console.error('Failed to update insights:', error)
      }
    }
  }, [transcriptBuffer, hasBuiltRundown, rundown, currentTopicIndex, recordingStartTime])

  // Audio recording hook
  const { 
    isRecording, 
    isListening, 
    startRecording, 
    stopRecording,
    getStream,
  } = useAudioRecorder({
    onTranscript: handleTranscript,
    transcribeInterval: 5000,
  })

  // Set up audio level monitoring
  useEffect(() => {
    if (isRecording) {
      const stream = getStream()
      if (stream) {
        audioContextRef.current = new AudioContext()
        analyserRef.current = audioContextRef.current.createAnalyser()
        const source = audioContextRef.current.createMediaStreamSource(stream)
        source.connect(analyserRef.current)
        analyserRef.current.fftSize = 256
        
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
        
        const updateLevel = () => {
          if (analyserRef.current) {
            analyserRef.current.getByteFrequencyData(dataArray)
            const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length
            setAudioLevel(average)
          }
          animationFrameRef.current = requestAnimationFrame(updateLevel)
        }
        
        updateLevel()
      }
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }
      setAudioLevel(0)
    }
  }, [isRecording, getStream])

  // Auto-progress topics every TOPIC_DURATION seconds
  useEffect(() => {
    if (!isRecording || !rundown || isBuilding) return
    
    // Start topic timer when rundown is first built
    if (!topicStartTime) {
      setTopicStartTime(Date.now())
      return
    }
    
    const interval = setInterval(() => {
      const elapsed = (Date.now() - topicStartTime) / 1000
      
      if (elapsed >= TOPIC_DURATION) {
        // Auto-advance to next topic
        if (currentTopicIndex < rundown.topics.length - 1) {
          const newIndex = currentTopicIndex + 1
          setCurrentTopicIndex(newIndex)
          setTopicStartTime(Date.now())
          
          setRundown(prev => {
            if (!prev) return null
            return {
              ...prev,
              topics: prev.topics.map((topic, i) => ({
                ...topic,
                status: i < newIndex ? 'completed' : i === newIndex ? 'active' : 'upcoming',
              })),
              currentInsight: `Moving to: ${prev.topics[newIndex]?.title}`,
            }
          })
        }
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isRecording, rundown, isBuilding, topicStartTime, currentTopicIndex])

  // Handle recording toggle
  const handleToggleRecording = useCallback(async () => {
    if (isRecording) {
      // Stop recording
      stopRecording()
      const endTime = Date.now()
      
      // Stop MediaRecorder and wait for final data
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop()
      }
      
      if (videoStream) {
        // Create final recording blob
        if (recordedChunks.length > 0) {
          const blob = new Blob(recordedChunks, { type: 'video/webm' })
          setRecordingData({
            blob,
            duration: endTime - (recordingStartTime || endTime),
            startTime: recordingStartTime || endTime,
            endTime,
          })
          setShowPostRecording(true)
        }
        
        videoStream.getTracks().forEach(track => track.stop())
        setVideoStream(null)
      }
      
      setRecordingStartTime(null)
      setRecordedChunks([])
      setMediaRecorder(null)
    } else {
      // Start recording
      await startRecording()
      const startTime = Date.now()
      setRecordingStartTime(startTime)
      setRecordedChunks([])
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            facingMode: 'user',
          },
          audio: true, // Include audio in video recording
        })
        setVideoStream(stream)
        
        // Set up MediaRecorder for video capture
        const recorder = new MediaRecorder(stream, {
          mimeType: 'video/webm;codecs=vp9,opus',
        })
        
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            setRecordedChunks(prev => [...prev, event.data])
          }
        }
        
        recorder.start(1000) // Capture in 1-second chunks
        setMediaRecorder(recorder)
      } catch (err) {
        console.error('Media access denied:', err)
      }
    }
  }, [isRecording, startRecording, stopRecording, videoStream, mediaRecorder, recordedChunks, recordingStartTime])

  // Set video source when stream is available
  useEffect(() => {
    if (videoRef.current && videoStream) {
      videoRef.current.srcObject = videoStream
    }
  }, [videoStream])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop())
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [videoStream])

  // Clear transition suggestion after showing
  useEffect(() => {
    if (transitionSuggestion) {
      const timer = setTimeout(() => setTransitionSuggestion(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [transitionSuggestion])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const storedRoomCode = window.localStorage.getItem(ROOM_CODE_STORAGE_KEY)
    const nextRoomCode = storedRoomCode || createInviteCode()

    if (!storedRoomCode) {
      window.localStorage.setItem(ROOM_CODE_STORAGE_KEY, nextRoomCode)
    }

    setInviteCode(nextRoomCode)
  }, [])

  useEffect(() => {
    if (!inviteCopied) {
      return
    }

    const timer = window.setTimeout(() => setInviteCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [inviteCopied])

  const handleInviteGuests = useCallback(async () => {
    if (!inviteCode) {
      return
    }

    const joinUrl = `${window.location.origin}/join/${inviteCode}`

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(joinUrl)
      } else {
        const input = document.createElement('input')
        input.value = joinUrl
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        document.body.removeChild(input)
      }

      setInviteCopied(true)
    } catch (error) {
      console.error('Failed to copy invite link:', error)
      window.prompt('Copy this invite link:', joinUrl)
    }
  }, [inviteCode])

  // Keyboard shortcuts - Q to capture quote, Space to toggle recording
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      
      if (e.key === 'q' && rundown && isRecording) {
        // Capture quote from current transcript
        const newQuote: QuoteCapture = {
          id: `quote-${Date.now()}`,
          text: transcriptBuffer || 'Captured moment',
          timestamp: Date.now(),
          topicId: rundown.topics[currentTopicIndex]?.id || null,
        }
        setQuotes(prev => [...prev, newQuote])
      } else if (e.key === ' ' && !e.repeat) {
        e.preventDefault()
        handleToggleRecording()
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [rundown, currentTopicIndex, isRecording, transcriptBuffer, handleToggleRecording])

return (
    <div className="h-screen w-screen flex flex-col items-center justify-center relative">
        {/* Top bar with timer and invite */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-4">
          <ShowTimer startTime={recordingStartTime} isRecording={isRecording} />
        
        {/* Audio level indicator */}
        {isRecording && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-neutral-200 shadow-sm">
            <Volume2 className="w-3.5 h-3.5 text-neutral-500" />
            <AudioLevelIndicator level={audioLevel} isActive={isListening} />
          </div>
        )}
      </div>

{/* Capture Quote button - only when recording with a rundown */}
        {rundown && isRecording && (
          <div className="absolute top-4 left-4">
            <button
              onClick={() => {
                const newQuote: QuoteCapture = {
                  id: `quote-${Date.now()}`,
                  text: transcriptBuffer || 'Captured moment',
                  timestamp: Date.now(),
                  topicId: rundown.topics[currentTopicIndex]?.id || null,
                }
                setQuotes(prev => [...prev, newQuote])
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-full transition-colors shadow-lg"
            >
              Capture Quote
            </button>
          </div>
        )}

{/* Main content: Rundown Panel + Monolith + Controls */}
        <div className="flex items-start gap-6">
{/* Rundown Panel - only show when rundown exists */}
          {rundown && !isBuilding && (
            <RundownPanel
              rundown={rundown}
              currentTopicIndex={currentTopicIndex}
              quotes={quotes}
              topicStartTime={topicStartTime}
              topicDuration={TOPIC_DURATION}
              isRecording={isRecording}
              onTopicClick={(index) => {
                setCurrentTopicIndex(index)
                setTopicStartTime(Date.now()) // Reset timer on manual topic change
                setRundown(prev => prev ? {
                  ...prev,
                  topics: prev.topics.map((t, i) => ({
                    ...t,
                    status: i < index ? 'completed' : i === index ? 'active' : 'upcoming'
                  }))
                } : null)
              }}
              className="h-[calc(50vw*9/16)]"
            />
          )}

          {/* Monolith + controls */}
          <div className="flex flex-col items-center gap-6">
            {/* 16:9 Monolith at 50vw with overlays */}
            <div className="relative">
              <MonolithView
                viewMode={viewMode}
                layoutMode={layoutMode}
                videoRef={videoRef}
                localStream={videoStream}
                isBuilding={isBuilding}
                isListening={isListening}
                isRecording={isRecording}
                rundown={rundown}
                currentTopicIndex={currentTopicIndex}
                quotes={quotes}
                transitionSuggestion={transitionSuggestion}
              />
            </div>
            
            {/* Control panel directly below */}
            <MonolithControls
              viewModes={VIEW_MODES}
              currentMode={viewMode}
              onModeChange={setViewMode}
              layoutMode={layoutMode}
              onLayoutModeChange={setLayoutMode}
              isRecording={isRecording}
              isListening={isListening}
              onToggleRecording={handleToggleRecording}
              inviteCode={inviteCode}
              inviteCopied={inviteCopied}
              onInviteGuests={handleInviteGuests}
            />
          </div>
        </div>

      {/* Keyboard shortcuts hint */}
      {rundown && isRecording && (
        <div className="absolute bottom-4 left-4 flex items-center gap-2 text-[10px] text-neutral-400 bg-white/80 backdrop-blur-sm px-3 py-2 rounded-full border border-neutral-200/50">
          <span className="px-1.5 py-0.5 bg-neutral-100 rounded font-mono">Q</span>
          <span>Capture Quote</span>
          <span className="mx-1 text-neutral-300">|</span>
          <span className="px-1.5 py-0.5 bg-neutral-100 rounded font-mono">Space</span>
          <span>Stop Recording</span>
        </div>
      )}



{/* Post-recording download screen */}
        {showPostRecording && recordingData && (
          <PostRecordingScreen
            recordingData={recordingData}
            rundown={rundown}
            onClose={() => {
              setShowPostRecording(false)
              setRecordingData(null)
            }}
            onNewRecording={() => {
              setShowPostRecording(false)
              setRecordingData(null)
              setRundown(null)
              setHasBuiltRundown(false)
              setCurrentTopicIndex(0)
              setTranscriptBuffer('')
            }}
          />
)}
    </div>
  )
}
