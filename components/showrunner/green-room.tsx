'use client'

import { cn } from '@/lib/utils'
import type { Participant } from '@/lib/types'
import { Mic, MicOff, Video, VideoOff, Crown, UserCircle, Radio } from 'lucide-react'

interface GreenRoomProps {
  participants: Participant[]
  isLive: boolean
  onToggleMute?: (id: string) => void
  onToggleVideo?: (id: string) => void
  onRemoveParticipant?: (id: string) => void
  className?: string
}

export function GreenRoom({
  participants,
  isLive,
  onToggleMute,
  onToggleVideo,
  onRemoveParticipant,
  className,
}: GreenRoomProps) {
  const hosts = participants.filter(p => p.role === 'host')
  const guests = participants.filter(p => p.role === 'guest')
  const producers = participants.filter(p => p.role === 'producer')

  return (
    <div className={cn(
      'bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden',
      className
    )}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-neutral-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-neutral-900">Green Room</h3>
          <span className="text-xs text-neutral-500">
            {participants.filter(p => p.isConnected).length} connected
          </span>
        </div>
        {isLive && (
          <div className="flex items-center gap-1.5 px-2 py-1 bg-red-50 rounded-full">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-semibold text-red-600 uppercase tracking-wide">Live</span>
          </div>
        )}
      </div>

      {/* Participant list */}
      <div className="p-2 space-y-1 max-h-[300px] overflow-y-auto">
        {/* Hosts */}
        {hosts.map(participant => (
          <ParticipantRow 
            key={participant.id} 
            participant={participant}
            onToggleMute={onToggleMute}
            onToggleVideo={onToggleVideo}
          />
        ))}

        {/* Guests */}
        {guests.length > 0 && (
          <>
            <div className="px-2 py-1">
              <span className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">Guests</span>
            </div>
            {guests.map(participant => (
              <ParticipantRow 
                key={participant.id} 
                participant={participant}
                onToggleMute={onToggleMute}
                onToggleVideo={onToggleVideo}
                onRemove={onRemoveParticipant}
              />
            ))}
          </>
        )}

        {/* Producers */}
        {producers.length > 0 && (
          <>
            <div className="px-2 py-1">
              <span className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">Production</span>
            </div>
            {producers.map(participant => (
              <ParticipantRow 
                key={participant.id} 
                participant={participant}
                onToggleMute={onToggleMute}
                onToggleVideo={onToggleVideo}
              />
            ))}
          </>
        )}
      </div>
    </div>
  )
}

function ParticipantRow({ 
  participant, 
  onToggleMute,
  onToggleVideo,
  onRemove,
}: { 
  participant: Participant
  onToggleMute?: (id: string) => void
  onToggleVideo?: (id: string) => void
  onRemove?: (id: string) => void
}) {
  return (
    <div className={cn(
      'flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors',
      participant.isConnected ? 'bg-neutral-50' : 'bg-neutral-50/50 opacity-60',
      participant.isSpeaking && 'ring-2 ring-green-500/30 bg-green-50/50'
    )}>
      {/* Avatar */}
      <div className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
        participant.role === 'host' ? 'bg-amber-100 text-amber-700' : 
        participant.role === 'producer' ? 'bg-purple-100 text-purple-700' : 
        'bg-neutral-200 text-neutral-600'
      )}>
        {participant.avatar ? (
          <img src={participant.avatar} alt="" className="w-full h-full rounded-full object-cover" />
        ) : (
          participant.name.charAt(0).toUpperCase()
        )}
      </div>

      {/* Name and status */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-neutral-900 truncate">
            {participant.name}
          </span>
          {participant.role === 'host' && (
            <Crown className="w-3 h-3 text-amber-500 flex-shrink-0" />
          )}
          {participant.isSpeaking && (
            <Radio className="w-3 h-3 text-green-500 flex-shrink-0 animate-pulse" />
          )}
        </div>
        <span className={cn(
          'text-[10px]',
          participant.isConnected ? 'text-green-600' : 'text-neutral-400'
        )}>
          {participant.isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onToggleMute?.(participant.id)}
          className={cn(
            'p-1.5 rounded-full transition-colors',
            participant.isMuted 
              ? 'bg-red-100 text-red-600 hover:bg-red-200'
              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
          )}
        >
          {participant.isMuted ? (
            <MicOff className="w-3.5 h-3.5" />
          ) : (
            <Mic className="w-3.5 h-3.5" />
          )}
        </button>
        <button
          onClick={() => onToggleVideo?.(participant.id)}
          className={cn(
            'p-1.5 rounded-full transition-colors',
            participant.isVideoOff 
              ? 'bg-red-100 text-red-600 hover:bg-red-200'
              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
          )}
        >
          {participant.isVideoOff ? (
            <VideoOff className="w-3.5 h-3.5" />
          ) : (
            <Video className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  )
}
