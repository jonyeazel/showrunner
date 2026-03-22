'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface LowerThirdProps {
  name: string
  title?: string
  isVisible: boolean
  position?: 'left' | 'center' | 'right'
  variant?: 'default' | 'minimal' | 'accent'
  className?: string
}

export function LowerThird({ 
  name, 
  title,
  isVisible,
  position = 'left',
  variant = 'default',
  className 
}: LowerThirdProps) {
  const [isAnimating, setIsAnimating] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true)
      // Small delay before animation starts
      setTimeout(() => setIsAnimating(true), 50)
    } else {
      setIsAnimating(false)
      // Wait for animation to complete before unmounting
      setTimeout(() => setShouldRender(false), 500)
    }
  }, [isVisible])

  if (!shouldRender) return null

  const positionClasses = {
    left: 'left-6',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-6',
  }

  const variantClasses = {
    default: 'bg-white border border-neutral-200',
    minimal: 'bg-black/70 backdrop-blur-sm border border-white/10',
    accent: 'bg-neutral-900 border border-neutral-700',
  }

  const textClasses = {
    default: 'text-neutral-900',
    minimal: 'text-white',
    accent: 'text-white',
  }

  const subtitleClasses = {
    default: 'text-neutral-500',
    minimal: 'text-white/70',
    accent: 'text-neutral-400',
  }

  return (
    <div 
      className={cn(
        'absolute bottom-8 z-20',
        positionClasses[position],
        className
      )}
    >
      <div 
        className={cn(
          'overflow-hidden rounded-lg shadow-lg transition-all duration-500',
          variantClasses[variant],
          isAnimating 
            ? 'opacity-100 translate-y-0' 
            : 'opacity-0 translate-y-4'
        )}
      >
        {/* Accent bar */}
        {variant === 'accent' && (
          <div className="h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
        )}

        <div className="px-5 py-3">
          {/* Name */}
          <h4 className={cn(
            'text-lg font-semibold tracking-tight',
            textClasses[variant]
          )}>
            {name}
          </h4>

          {/* Title/Role */}
          {title && (
            <p className={cn(
              'text-sm mt-0.5',
              subtitleClasses[variant]
            )}>
              {title}
            </p>
          )}
        </div>

        {/* Slide-in accent line for default variant */}
        {variant === 'default' && (
          <div 
            className={cn(
              'h-1 bg-neutral-900 transition-transform duration-700 ease-out origin-left',
              isAnimating ? 'scale-x-100' : 'scale-x-0'
            )} 
          />
        )}
      </div>
    </div>
  )
}

// Multiple lower thirds for panel shows
interface PanelLowerThirdsProps {
  participants: Array<{
    id: string
    name: string
    title?: string
    position: number // 0-4 for slot position
  }>
  isVisible: boolean
}

export function PanelLowerThirds({ participants, isVisible }: PanelLowerThirdsProps) {
  return (
    <>
      {participants.map((participant, index) => (
        <LowerThird
          key={participant.id}
          name={participant.name}
          title={participant.title}
          isVisible={isVisible}
          variant="minimal"
          position="left"
          className={cn(
            'transition-all duration-300',
            // Stagger the animation
            { 'transition-delay-100': index === 1 },
            { 'transition-delay-200': index === 2 },
            { 'transition-delay-300': index === 3 },
            { 'transition-delay-400': index === 4 },
          )}
        />
      ))}
    </>
  )
}
