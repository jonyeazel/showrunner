'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { cn } from '@/lib/utils'
import type { ViewMode, ShowRundown, Topic, QuoteCapture, LayoutMode } from '@/lib/types'
import { User, Pencil, MonitorPlay, MonitorUp, Eraser, Trash2, Check, Quote } from 'lucide-react'
import Image from 'next/image'

interface MonolithViewProps {
  viewMode: ViewMode
  layoutMode?: LayoutMode
  videoRef?: React.RefObject<HTMLVideoElement | null>
  localStream?: MediaStream | null
  isBuilding?: boolean
  isListening?: boolean
  isRecording?: boolean
  rundown?: ShowRundown | null
  currentTopicIndex?: number
  quotes?: QuoteCapture[]
  transitionSuggestion?: string | null
}

// Sponsor logos
const sponsors = [
  { name: 'OpenAI', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Openai-MvSTiWKSelYJbNhJL9bH2Zzd6t3FsH.png' },
  { name: 'Anthropic', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Anthropic-89iT0Y670WG34O4j84zE4nsVpznk7p.png' },
  { name: 'Stripe', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Stripe-vgn2ETRz7Pc5vqrUaMFKiVYgYVreX8.png' },
  { name: 'Y Combinator', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Ycombinator-WgKt77YOv2CxeVoE2siu92Pd6rEeek.png' },
  { name: 'Shopify', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Shopify-XaNRHxsmz3YdLQyrxCSw1wFc39yzVS.png' },
  { name: 'Supabase', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Supabase-vdisXYHLBUIWsC459SdfAg3Xd6cLBo.png' },
  { name: 'v0', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/v0-lnRqZ2qhh7u2BrzbcK0SgkFF6bYQsk.png' },
  { name: 'Slack', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Slack-4wrnAqYaKxeCGwbAuugCoq7zNPN3O4.png' },
  { name: 'Claude Code', src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Claud%20Code-dXvyMlWJkhkmUTiHCayTxTqG0Z8mex.png' },
]

// Topic badge overlay - minimal, just shows current topic
function TopicOverlay({
  rundown,
  currentTopicIndex,
}: {
  rundown: ShowRundown
  currentTopicIndex: number
  isConstructing?: boolean
}) {
  const currentTopic = rundown.topics[currentTopicIndex]
  
  return (
    <div className="absolute top-3 left-3 z-10 pointer-events-none">
      <div className="flex items-center gap-2 px-3 py-1.5 bg-black/70 backdrop-blur-sm rounded-full">
        <span className="w-5 h-5 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center">
          {currentTopicIndex + 1}
        </span>
        <span className="text-white text-xs font-medium max-w-[200px] truncate">
          {currentTopic?.title || 'Starting...'}
        </span>
      </div>
    </div>
  )
}

// Sponsor ticker at bottom
function SponsorTicker() {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white via-white/95 to-transparent z-10 overflow-hidden">
      <div className="absolute bottom-2 left-0 flex items-center h-6 animate-sponsor-ticker">
        {/* Double the sponsors for seamless loop */}
        {[...sponsors, ...sponsors].map((sponsor, i) => (
          <div key={`${sponsor.name}-${i}`} className="flex items-center gap-3 mx-4 shrink-0">
            <div className="w-6 h-6 rounded overflow-hidden bg-neutral-100 flex items-center justify-center">
              <Image
                src={sponsor.src}
                alt={sponsor.name}
                width={24}
                height={24}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wide whitespace-nowrap">
              {sponsor.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// Quote capture notification
function QuoteNotification({ quote }: { quote: QuoteCapture }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 4000)
    return () => clearTimeout(timer)
  }, [])

  // Format timestamp
  const formatTime = (ts: number | string) => {
    const date = new Date(typeof ts === 'string' ? parseInt(ts) : ts)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  if (!isVisible) return null

  return (
    <div className="absolute top-3 right-14 z-20 animate-materialize">
      <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg shadow-sm">
        <Quote className="w-3.5 h-3.5 text-amber-600" />
        <span className="text-[11px] text-amber-700 font-medium">Quote captured</span>
        <span className="text-[10px] text-amber-500 font-mono">{formatTime(quote.timestamp)}</span>
      </div>
    </div>
  )
}

// Transition suggestion overlay
function TransitionOverlay({ suggestion }: { suggestion: string }) {
  return (
    <div className="absolute top-12 left-1/2 -translate-x-1/2 z-15 animate-materialize">
      <div className="px-4 py-2 bg-amber-500/90 backdrop-blur-sm rounded-full shadow-lg">
        <span className="text-xs text-white font-medium">Transition: {suggestion}</span>
      </div>
    </div>
  )
}

// Insight bar overlay - teleprompter style
function InsightOverlay({ insight }: { insight?: string }) {
  if (!insight) return null
  
  return (
    <div className="absolute bottom-14 left-4 right-4 z-10">
      <div className="px-4 py-3 rounded-xl bg-black/70 backdrop-blur-md border border-white/10">
        <p className="text-sm text-white leading-relaxed text-center">
          {insight}
        </p>
      </div>
    </div>
  )
}

// Listening indicator - LIVE badge style
function ListeningIndicator({ isListening, isRecording }: { isListening: boolean; isRecording: boolean }) {
  if (!isRecording) return null
  
  return (
    <div className="absolute top-3 right-3 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-600 shadow-lg">
      <div className="relative">
        <div className="w-2 h-2 rounded-full bg-white" />
        <div className="absolute inset-0 rounded-full bg-white animate-ping" />
      </div>
      <span className="text-xs font-bold text-white tracking-wider uppercase">
        LIVE
      </span>
    </div>
  )
}

// Clean building overlay
function BuildingOverlay({ progress }: { progress: number }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-20 bg-neutral-900/90 backdrop-blur-md">
      <div className="flex flex-col items-center gap-6">
        {/* Pulsing circle */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-2 border-white/20 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-white/40 flex items-center justify-center animate-pulse">
              <div className="w-8 h-8 rounded-full bg-white/80" />
            </div>
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-white/30 animate-ping" />
        </div>
        
        <div className="flex flex-col items-center gap-3">
          <span className="text-lg font-medium text-white">
            Analyzing your content...
          </span>
          <div className="w-48 h-1 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm text-white/60">
            Building show rundown
          </span>
        </div>
      </div>
    </div>
  )
}

// Presenter slot placeholder
function PresenterSlot({ 
  isMain = false, 
  showVideo = false,
  videoRef,
  stream,
  className 
}: { 
  isMain?: boolean
  showVideo?: boolean
  videoRef?: React.RefObject<HTMLVideoElement | null>
  stream?: MediaStream | null
  className?: string 
}) {
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const [hasVideo, setHasVideo] = useState(false)

  useEffect(() => {
    const videoElement = videoRef?.current || localVideoRef.current
    if (videoElement && stream) {
      videoElement.srcObject = stream
      setHasVideo(true)
    }
  }, [stream, videoRef])

  return (
    <div className={cn(
      'relative bg-neutral-50 rounded-lg',
      'flex items-center justify-center',
      className
    )}>
      {showVideo && (
        <video
          ref={videoRef || localVideoRef}
          autoPlay
          muted
          playsInline
          className={cn(
            'w-full h-full object-cover rounded-lg',
            hasVideo ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}
      
      {(!showVideo || !hasVideo) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-neutral-300">
          <div className="w-12 h-12 rounded-full border-2 border-neutral-200 flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-mono tracking-wider uppercase">
            {isMain ? 'Main Camera' : 'Guest Feed'}
          </span>
        </div>
      )}
    </div>
  )
}

// Whiteboard canvas
function WhiteboardCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 })
  const [penColor, setPenColor] = useState('#ffffff')
  const [isEraser, setIsEraser] = useState(false)

  const getCanvasCoords = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
  }, [])

  const startDrawing = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true)
    setLastPos(getCanvasCoords(e))
  }, [getCanvasCoords])

  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx || !canvas) return

    const pos = getCanvasCoords(e)
    ctx.beginPath()
    ctx.moveTo(lastPos.x, lastPos.y)
    ctx.lineTo(pos.x, pos.y)
    
    if (isEraser) {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = 20
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = penColor
      ctx.lineWidth = 2
    }
    
    ctx.lineCap = 'round'
    ctx.stroke()
    setLastPos(pos)
  }, [isDrawing, lastPos, getCanvasCoords, penColor, isEraser])

  const stopDrawing = useCallback(() => {
    setIsDrawing(false)
  }, [])

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx || !canvas) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const rect = entry.contentRect
        if (canvas.width !== rect.width || canvas.height !== rect.height) {
          canvas.width = rect.width
          canvas.height = rect.height
        }
      }
    })
    
    resizeObserver.observe(canvas.parentElement!)
    return () => resizeObserver.disconnect()
  }, [])

  const colors = ['#ffffff', '#ef4444', '#eab308', '#22c55e', '#3b82f6']

  return (
    <div className={cn('relative bg-neutral-900 overflow-hidden', className)}>
      {/* Grid */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #666 1px, transparent 1px),
            linear-gradient(to bottom, #666 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      
      <canvas
        ref={canvasRef}
        className={cn('absolute inset-0', isEraser ? 'cursor-cell' : 'cursor-crosshair')}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />

      {/* Toolbar */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 p-1.5 rounded-lg bg-neutral-800/90 backdrop-blur-sm border border-neutral-700">
        {colors.map(color => (
          <button
            key={color}
            onClick={() => { setPenColor(color); setIsEraser(false) }}
            className={cn(
              'w-5 h-5 rounded-full border-2 transition-transform',
              penColor === color && !isEraser ? 'border-white scale-110' : 'border-neutral-600'
            )}
            style={{ backgroundColor: color }}
          />
        ))}
        <div className="w-px h-4 bg-neutral-600 mx-0.5" />
        <button
          onClick={() => setIsEraser(!isEraser)}
          className={cn(
            'p-1 rounded',
            isEraser ? 'bg-white text-neutral-900' : 'hover:bg-neutral-700 text-neutral-400'
          )}
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={clearCanvas}
          className="p-1 rounded hover:bg-neutral-700 text-neutral-400 hover:text-red-400"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Placeholder hint */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="flex flex-col items-center gap-2 text-muted-foreground/10">
          <Pencil className="w-8 h-8" />
        </div>
      </div>
    </div>
  )
}

// Screenshare view
function ScreenshareView({ className }: { className?: string }) {
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null)
  const [isSharing, setIsSharing] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const startScreenshare = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      })
      
      setScreenStream(stream)
      setIsSharing(true)
      
      stream.getVideoTracks()[0].onended = () => {
        setScreenStream(null)
        setIsSharing(false)
      }
    } catch (err) {
      console.error('Failed to start screenshare:', err)
    }
  }, [])

  const stopScreenshare = useCallback(() => {
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop())
      setScreenStream(null)
      setIsSharing(false)
    }
  }, [screenStream])

  useEffect(() => {
    if (videoRef.current && screenStream) {
      videoRef.current.srcObject = screenStream
    }
  }, [screenStream])

  useEffect(() => {
    return () => {
      screenStream?.getTracks().forEach(track => track.stop())
    }
  }, [screenStream])

  if (isSharing) {
    return (
      <div className={cn('relative bg-black overflow-hidden', className)}>
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain" />
        <button
          onClick={stopScreenshare}
          className="absolute top-3 right-3 px-3 py-1.5 rounded bg-red-500 text-white text-xs font-medium hover:bg-red-600 flex items-center gap-1.5"
        >
          <MonitorUp className="w-3 h-3" />
          Stop
        </button>
      </div>
    )
  }

  return (
    <div 
      className={cn(
        'relative bg-neutral-100 overflow-hidden cursor-pointer hover:bg-neutral-200/70 transition-colors',
        className
      )}
      onClick={startScreenshare}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <MonitorPlay className="w-10 h-10" />
        <span className="text-xs font-mono">Click to Share Screen</span>
      </div>
    </div>
  )
}

export function MonolithView({ 
  viewMode, 
  layoutMode = 'segmented',
  videoRef, 
  localStream,
  isBuilding = false,
  isListening = false,
  isRecording = false,
  rundown,
  currentTopicIndex = 0,
  quotes = [],
  transitionSuggestion,
}: MonolithViewProps) {
  const [buildProgress, setBuildProgress] = useState(0)
  const [isConstructing, setIsConstructing] = useState(false)
  const [latestQuote, setLatestQuote] = useState<QuoteCapture | null>(null)

  // Handle building progress animation
  useEffect(() => {
    if (isBuilding) {
      setIsConstructing(true)
      setBuildProgress(0)
      const interval = setInterval(() => {
        setBuildProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            return 100
          }
          return prev + 2
        })
      }, 50)
      return () => clearInterval(interval)
    } else if (rundown) {
      // Keep constructing for the card animations to play
      const timer = setTimeout(() => setIsConstructing(false), rundown.topics.length * 500 + 1000)
      return () => clearTimeout(timer)
    }
  }, [isBuilding, rundown])

  // Track latest quote for notification
  useEffect(() => {
    if (quotes.length > 0) {
      setLatestQuote(quotes[quotes.length - 1])
    }
  }, [quotes])

  // The 16:9 monolith container at exactly 50vw
  const isOverlayMode = layoutMode === 'overlay'
  const containerClass = cn(
    'w-[50vw] aspect-video rounded-2xl overflow-hidden relative',
    isOverlayMode 
      ? 'border-0 shadow-lg' // No border in overlay - video fills entire space
      : 'border border-neutral-200/80 bg-[#f4f4f5] shadow-[0_2px_8px_rgba(0,0,0,0.04)]' // Segmented with gray bg
  )

  // Get inner content based on view mode and layout mode
  const getContent = () => {
    if (viewMode === 'whiteboard') {
      return <WhiteboardCanvas className="w-full h-full" />
    }

    if (viewMode === 'screenshare') {
      return <ScreenshareView className="w-full h-full" />
    }

    // OVERLAY MODE: Video fills entire canvas, no boxes/gaps
    if (isOverlayMode) {
      if (viewMode === 'single') {
        return (
          <PresenterSlot 
            isMain 
            showVideo 
            videoRef={videoRef}
            stream={localStream}
            className="w-full h-full rounded-none border-0" 
          />
        )
      }
      // For multi-presenter in overlay mode, main presenter fills background
      // with small PiP thumbnails for guests (like a traditional broadcast)
      return (
        <div className="w-full h-full relative">
          {/* Main host fills entire background */}
          <PresenterSlot 
            isMain 
            showVideo 
            videoRef={videoRef}
            stream={localStream}
            className="absolute inset-0 rounded-none border-0" 
          />
          {/* Guest PiP thumbnails in bottom right */}
          <div className="absolute bottom-4 right-4 flex gap-2 z-10">
            {viewMode === 'two' && (
              <PresenterSlot className="w-32 h-24 rounded-lg shadow-lg border-2 border-white/20" />
            )}
            {viewMode === 'three' && (
              <>
                <PresenterSlot className="w-28 h-20 rounded-lg shadow-lg border-2 border-white/20" />
                <PresenterSlot className="w-28 h-20 rounded-lg shadow-lg border-2 border-white/20" />
              </>
            )}
            {viewMode === 'four' && (
              <>
                <PresenterSlot className="w-24 h-18 rounded-lg shadow-lg border-2 border-white/20" />
                <PresenterSlot className="w-24 h-18 rounded-lg shadow-lg border-2 border-white/20" />
                <PresenterSlot className="w-24 h-18 rounded-lg shadow-lg border-2 border-white/20" />
              </>
            )}
            {viewMode === 'five' && (
              <div className="grid grid-cols-2 gap-1">
                <PresenterSlot className="w-20 h-14 rounded shadow-lg border border-white/20" />
                <PresenterSlot className="w-20 h-14 rounded shadow-lg border border-white/20" />
                <PresenterSlot className="w-20 h-14 rounded shadow-lg border border-white/20" />
                <PresenterSlot className="w-20 h-14 rounded shadow-lg border border-white/20" />
              </div>
            )}
          </div>
        </div>
      )
    }

    // SEGMENTED MODE: Distinct boxes with gaps and rounded corners
    if (viewMode === 'single') {
      return (
        <div className="w-full h-full p-2">
          <PresenterSlot 
            isMain 
            showVideo 
            videoRef={videoRef}
            stream={localStream}
            className="w-full h-full" 
          />
        </div>
      )
    }

    if (viewMode === 'two') {
      return (
        <div className="w-full h-full grid grid-cols-2 gap-2 p-2">
          <PresenterSlot isMain showVideo videoRef={videoRef} stream={localStream} className="w-full h-full" />
          <PresenterSlot className="w-full h-full" />
        </div>
      )
    }

    if (viewMode === 'three') {
      return (
        <div className="w-full h-full flex gap-2 p-2">
          <PresenterSlot isMain showVideo videoRef={videoRef} stream={localStream} className="flex-[2] h-full" />
          <div className="flex-1 flex flex-col gap-2">
            <PresenterSlot className="flex-1 w-full" />
            <PresenterSlot className="flex-1 w-full" />
          </div>
        </div>
      )
    }

    if (viewMode === 'four') {
      return (
        <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-2 p-2">
          <PresenterSlot isMain showVideo videoRef={videoRef} stream={localStream} />
          <PresenterSlot />
          <PresenterSlot />
          <PresenterSlot />
        </div>
      )
    }

    if (viewMode === 'five') {
      return (
        <div className="w-full h-full flex gap-2 p-2">
          <PresenterSlot isMain showVideo videoRef={videoRef} stream={localStream} className="flex-[2] h-full" />
          <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-2">
            <PresenterSlot className="w-full h-full" />
            <PresenterSlot className="w-full h-full" />
            <PresenterSlot className="w-full h-full" />
            <PresenterSlot className="w-full h-full" />
          </div>
        </div>
      )
    }

    return null
  }

  return (
    <div className={containerClass}>
      {/* Main content */}
      {getContent()}
      
      {/* Overlays */}
      <ListeningIndicator isListening={isListening} isRecording={isRecording} />
      
      {isBuilding && <BuildingOverlay progress={buildProgress} />}
      
      {/* Waiting for speech hint when recording but no rundown */}
      {isRecording && !rundown && !isBuilding && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
          <div className="px-4 py-2 bg-white/95 rounded-full border border-neutral-200 shadow-sm flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1 bg-neutral-400 rounded-full animate-bounce"
                  style={{ 
                    height: '12px',
                    animationDelay: `${i * 0.15}s`,
                    animationDuration: '0.6s'
                  }}
                />
              ))}
            </div>
            <span className="text-xs text-neutral-600">Speak naturally - AI rundown will appear</span>
          </div>
        </div>
      )}
      
      {rundown && !isBuilding && (
        <>
          <TopicOverlay 
            rundown={rundown} 
            currentTopicIndex={currentTopicIndex}
            isConstructing={isConstructing}
          />
          <InsightOverlay insight={rundown.currentInsight} />
          <SponsorTicker />
        </>
      )}

      {latestQuote && <QuoteNotification quote={latestQuote} />}
      
      {transitionSuggestion && <TransitionOverlay suggestion={transitionSuggestion} />}
    </div>
  )
}
