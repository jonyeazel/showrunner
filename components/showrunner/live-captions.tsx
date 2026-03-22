'use client'

import { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Captions, CaptionsOff } from 'lucide-react'

interface LiveCaptionsProps {
  transcript: string
  isEnabled: boolean
  onToggle: () => void
  className?: string
}

export function LiveCaptions({ 
  transcript, 
  isEnabled, 
  onToggle,
  className 
}: LiveCaptionsProps) {
  const [displayText, setDisplayText] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  // Keep only last ~150 characters for display
  useEffect(() => {
    if (transcript) {
      const words = transcript.split(' ')
      const lastWords = words.slice(-25).join(' ')
      setDisplayText(lastWords)
    }
  }, [transcript])

  if (!isEnabled) {
    return (
      <button
        onClick={onToggle}
        className={cn(
          'flex items-center gap-2 px-3 py-2 bg-white/90 backdrop-blur-sm rounded-full border border-neutral-200 shadow-sm hover:bg-white transition-colors',
          className
        )}
      >
        <CaptionsOff className="w-4 h-4 text-neutral-400" />
        <span className="text-xs text-neutral-500">Captions Off</span>
      </button>
    )
  }

  return (
    <div className={cn(
      'flex items-start gap-2',
      className
    )}>
      {/* Caption display */}
      <div 
        ref={containerRef}
        className="flex-1 px-4 py-3 bg-black/80 backdrop-blur-sm rounded-xl max-w-2xl"
      >
        <p className="text-white text-sm font-medium leading-relaxed">
          {displayText || (
            <span className="text-white/50 italic">Waiting for speech...</span>
          )}
        </p>
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="p-2 bg-white/90 backdrop-blur-sm rounded-full border border-neutral-200 shadow-sm hover:bg-white transition-colors flex-shrink-0"
      >
        <Captions className="w-4 h-4 text-neutral-600" />
      </button>
    </div>
  )
}
