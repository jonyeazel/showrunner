'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface CountdownTimerProps {
  onComplete: () => void
  onCancel: () => void
  seconds?: number
}

export function CountdownTimer({ 
  onComplete, 
  onCancel,
  seconds = 5 
}: CountdownTimerProps) {
  const [count, setCount] = useState(seconds)
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    if (!isActive) return

    if (count === 0) {
      onComplete()
      return
    }

    const timer = setTimeout(() => {
      setCount(prev => prev - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [count, isActive, onComplete])

  const handleCancel = useCallback(() => {
    setIsActive(false)
    onCancel()
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm">
      {/* Large countdown number */}
      <div className="relative">
        {/* Pulsing ring */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="w-64 h-64 rounded-full border-4 border-white/20 animate-ping"
            style={{ animationDuration: '1s' }}
          />
        </div>

        {/* Inner circle with number */}
        <div className="relative w-64 h-64 rounded-full bg-neutral-900 border-4 border-white flex items-center justify-center">
          <span 
            className="text-9xl font-bold text-white tabular-nums"
            key={count}
            style={{
              animation: 'countdownPop 0.3s ease-out',
            }}
          >
            {count}
          </span>
        </div>

        {/* Going live text */}
        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center">
          <p className="text-2xl font-semibold text-white">Going Live</p>
          <p className="text-sm text-neutral-400 mt-1">Get ready!</p>
        </div>
      </div>

      {/* Cancel button */}
      <button
        onClick={handleCancel}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-white font-medium transition-colors"
      >
        Cancel
      </button>

      {/* Animation keyframes */}
      <style jsx>{`
        @keyframes countdownPop {
          0% {
            transform: scale(0.5);
            opacity: 0;
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}
