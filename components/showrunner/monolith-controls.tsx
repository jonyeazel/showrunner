'use client'

import { cn } from '@/lib/utils'
import type { ViewMode, LayoutMode } from '@/lib/types'
import { Check, Link2, Layers, Square } from 'lucide-react'

interface MonolithControlsProps {
  viewModes: { mode: ViewMode; label: string }[]
  currentMode: ViewMode
  onModeChange: (mode: ViewMode) => void
  layoutMode: LayoutMode
  onLayoutModeChange: (mode: LayoutMode) => void
  isRecording: boolean
  isListening: boolean
  onToggleRecording: () => void
  inviteCode: string
  inviteCopied: boolean
  onInviteGuests: () => void
}

export function MonolithControls({
  viewModes,
  currentMode,
  onModeChange,
  layoutMode,
  onLayoutModeChange,
  isRecording,
  isListening,
  onToggleRecording,
  inviteCode,
  inviteCopied,
  onInviteGuests,
}: MonolithControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-full border border-neutral-200/80 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      {/* Record button - larger and more prominent */}
      <button
        onClick={onToggleRecording}
        className={cn(
          'relative w-12 h-12 rounded-full flex items-center justify-center transition-all',
          'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white',
          isRecording
            ? 'bg-red-500 hover:bg-red-600 focus:ring-red-500'
            : 'bg-neutral-900 hover:bg-neutral-800 focus:ring-neutral-500'
        )}
      >
        {/* Pulsing ring when recording */}
        {isRecording && (
          <>
            <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-25" />
            <span className="absolute inset-0 rounded-full bg-red-500/20 animate-pulse" />
          </>
        )}
        
        {/* Listening indicator ring */}
        {isListening && (
          <span className="absolute inset-[-3px] rounded-full border-2 border-green-500 animate-pulse" />
        )}
        
        {isRecording ? (
          <div className="w-4 h-4 rounded-sm bg-white relative z-10" />
        ) : (
          <div className="w-4 h-4 rounded-full bg-white relative z-10" />
        )}
      </button>

      <div className="w-px h-8 bg-neutral-200 mx-1" />

      {/* Layout mode toggle - Segmented vs Overlay */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-full">
        <button
          onClick={() => onLayoutModeChange('segmented')}
          className={cn(
            'p-2 rounded-full flex items-center justify-center transition-all',
            layoutMode === 'segmented'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-400 hover:text-neutral-600'
          )}
          title="Segmented Layout"
        >
          <Layers className="w-4 h-4" />
        </button>
        <button
          onClick={() => onLayoutModeChange('overlay')}
          className={cn(
            'p-2 rounded-full flex items-center justify-center transition-all',
            layoutMode === 'overlay'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-400 hover:text-neutral-600'
          )}
          title="Overlay Layout"
        >
          <Square className="w-4 h-4" />
        </button>
      </div>

      <div className="w-px h-8 bg-neutral-200 mx-1" />

      <button
        onClick={onInviteGuests}
        disabled={!inviteCode}
        className={cn(
          'h-10 rounded-full px-4 flex items-center gap-2 text-sm font-medium transition-all',
          'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white',
          inviteCopied
            ? 'bg-green-500 text-white focus:ring-green-500'
            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-900 hover:text-white focus:ring-neutral-500',
          !inviteCode && 'cursor-not-allowed opacity-60'
        )}
        title={inviteCode ? `Copy invite link for room ${inviteCode}` : 'Preparing invite link'}
      >
        {inviteCopied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
        <span>{inviteCopied ? 'Copied' : 'Invite'}</span>
        {inviteCode && (
          <span
            className={cn(
              'hidden sm:inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-mono tracking-[0.18em]',
              inviteCopied ? 'bg-white/20 text-white' : 'bg-white text-neutral-500'
            )}
          >
            {inviteCode}
          </span>
        )}
      </button>

      <div className="w-px h-8 bg-neutral-200 mx-1" />

      {/* View mode selector - circular buttons */}
      {viewModes.map(({ mode, label }) => (
        <button
          key={mode}
          onClick={() => onModeChange(mode)}
          className={cn(
            'w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-mono font-medium transition-all',
            currentMode === mode
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
