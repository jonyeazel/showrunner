'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface SoundEffect {
  id: string
  name: string
  icon: string
  shortcut: string
}

const SOUND_EFFECTS: SoundEffect[] = [
  { id: 'applause', name: 'Applause', icon: '👏', shortcut: '1' },
  { id: 'laugh', name: 'Laugh Track', icon: '😂', shortcut: '2' },
  { id: 'drumroll', name: 'Drum Roll', icon: '🥁', shortcut: '3' },
  { id: 'airhorn', name: 'Air Horn', icon: '📯', shortcut: '4' },
  { id: 'ding', name: 'Ding', icon: '🔔', shortcut: '5' },
  { id: 'fail', name: 'Fail Sound', icon: '📉', shortcut: '6' },
  { id: 'suspense', name: 'Suspense', icon: '😱', shortcut: '7' },
  { id: 'victory', name: 'Victory', icon: '🎉', shortcut: '8' },
]

interface SoundBoardProps {
  className?: string
  onPlaySound?: (soundId: string) => void
}

export function SoundBoard({ className, onPlaySound }: SoundBoardProps) {
  const [activeSound, setActiveSound] = useState<string | null>(null)

  const handlePlaySound = (soundId: string) => {
    setActiveSound(soundId)
    onPlaySound?.(soundId)
    
    // Visual feedback - reset after animation
    setTimeout(() => setActiveSound(null), 300)
  }

  return (
    <div className={cn(
      'bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden',
      className
    )}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-neutral-100">
        <h3 className="text-sm font-semibold text-neutral-900">Sound Effects</h3>
        <p className="text-[10px] text-neutral-500 mt-0.5">Press number keys 1-8</p>
      </div>

      {/* Sound grid */}
      <div className="p-2 grid grid-cols-4 gap-1.5">
        {SOUND_EFFECTS.map(sound => (
          <button
            key={sound.id}
            onClick={() => handlePlaySound(sound.id)}
            className={cn(
              'flex flex-col items-center justify-center p-2 rounded-lg transition-all',
              'hover:bg-neutral-100 active:scale-95',
              activeSound === sound.id && 'bg-neutral-900 text-white scale-95'
            )}
          >
            <span className="text-xl mb-0.5">{sound.icon}</span>
            <span className="text-[9px] font-medium text-neutral-600 truncate w-full text-center">
              {sound.name}
            </span>
            <span className="text-[8px] text-neutral-400 font-mono mt-0.5">
              {sound.shortcut}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
