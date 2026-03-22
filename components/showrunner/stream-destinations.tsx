'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Wifi, WifiOff, Plus, Trash2, Eye, EyeOff, ExternalLink } from 'lucide-react'

export interface StreamDestination {
  id: string
  platform: 'youtube' | 'twitch' | 'linkedin' | 'facebook' | 'custom'
  name: string
  streamKey: string
  rtmpUrl: string
  isConnected: boolean
  isLive: boolean
}

const PLATFORM_INFO: Record<StreamDestination['platform'], { name: string; color: string; rtmpUrl: string }> = {
  youtube: { name: 'YouTube', color: '#FF0000', rtmpUrl: 'rtmp://a.rtmp.youtube.com/live2' },
  twitch: { name: 'Twitch', color: '#9146FF', rtmpUrl: 'rtmp://live.twitch.tv/app' },
  linkedin: { name: 'LinkedIn', color: '#0A66C2', rtmpUrl: 'rtmps://prod-rtmp-va.linkedin.com:443/liveapp' },
  facebook: { name: 'Facebook', color: '#1877F2', rtmpUrl: 'rtmps://live-api-s.facebook.com:443/rtmp' },
  custom: { name: 'Custom RTMP', color: '#737373', rtmpUrl: '' },
}

interface StreamDestinationsProps {
  destinations: StreamDestination[]
  onAddDestination: (platform: StreamDestination['platform']) => void
  onRemoveDestination: (id: string) => void
  onUpdateDestination: (id: string, updates: Partial<StreamDestination>) => void
  onToggleConnection: (id: string) => void
  isRecording: boolean
}

export function StreamDestinations({
  destinations,
  onAddDestination,
  onRemoveDestination,
  onUpdateDestination,
  onToggleConnection,
  isRecording,
}: StreamDestinationsProps) {
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [showStreamKey, setShowStreamKey] = useState<string | null>(null)

  const connectedCount = destinations.filter(d => d.isConnected).length
  const liveCount = destinations.filter(d => d.isLive).length

  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm">
      {/* Header */}
      <div className="px-3 py-2 border-b border-neutral-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-neutral-600" />
          <h3 className="text-sm font-semibold text-neutral-900">Stream To</h3>
          {liveCount > 0 && (
            <span className="px-1.5 py-0.5 bg-red-500 text-white rounded text-[9px] font-bold animate-pulse">
              LIVE
            </span>
          )}
        </div>
        <div className="relative">
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="p-1.5 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4 text-neutral-600" />
          </button>
          
          {showAddMenu && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 py-1 z-10">
              {(Object.keys(PLATFORM_INFO) as StreamDestination['platform'][]).map((platform) => (
                <button
                  key={platform}
                  onClick={() => {
                    onAddDestination(platform)
                    setShowAddMenu(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-neutral-50 transition-colors"
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: PLATFORM_INFO[platform].color }}
                  />
                  {PLATFORM_INFO[platform].name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Destinations list */}
      <div className="max-h-64 overflow-y-auto">
        {destinations.length === 0 ? (
          <div className="py-8 text-center text-neutral-400">
            <WifiOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No streaming destinations</p>
            <p className="text-[10px] mt-0.5">Add YouTube, Twitch, or more</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {destinations.map((dest) => (
              <div key={dest.id} className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: PLATFORM_INFO[dest.platform].color }}
                    />
                    <span className="text-xs font-medium text-neutral-900">
                      {dest.name || PLATFORM_INFO[dest.platform].name}
                    </span>
                    {dest.isLive && (
                      <span className="px-1 py-0.5 bg-red-100 text-red-600 rounded text-[8px] font-bold">
                        LIVE
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onToggleConnection(dest.id)}
                      disabled={!dest.streamKey}
                      className={cn(
                        'px-2 py-1 rounded text-[10px] font-medium transition-colors',
                        dest.isConnected
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
                        !dest.streamKey && 'opacity-40 cursor-not-allowed'
                      )}
                    >
                      {dest.isConnected ? 'Connected' : 'Connect'}
                    </button>
                    <button
                      onClick={() => onRemoveDestination(dest.id)}
                      className="p-1 hover:bg-red-100 rounded transition-colors"
                    >
                      <Trash2 className="w-3 h-3 text-neutral-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>

                {/* Stream key input */}
                <div className="flex items-center gap-1.5">
                  <input
                    type={showStreamKey === dest.id ? 'text' : 'password'}
                    value={dest.streamKey}
                    onChange={(e) => onUpdateDestination(dest.id, { streamKey: e.target.value })}
                    placeholder="Stream key..."
                    className="flex-1 px-2 py-1.5 text-[10px] font-mono bg-neutral-100 rounded border-0 focus:outline-none focus:ring-1 focus:ring-neutral-300"
                  />
                  <button
                    onClick={() => setShowStreamKey(showStreamKey === dest.id ? null : dest.id)}
                    className="p-1.5 hover:bg-neutral-100 rounded transition-colors"
                  >
                    {showStreamKey === dest.id ? (
                      <EyeOff className="w-3 h-3 text-neutral-500" />
                    ) : (
                      <Eye className="w-3 h-3 text-neutral-500" />
                    )}
                  </button>
                </div>

                {/* RTMP URL (for custom) */}
                {dest.platform === 'custom' && (
                  <input
                    type="text"
                    value={dest.rtmpUrl}
                    onChange={(e) => onUpdateDestination(dest.id, { rtmpUrl: e.target.value })}
                    placeholder="rtmp://..."
                    className="w-full px-2 py-1.5 text-[10px] font-mono bg-neutral-100 rounded border-0 focus:outline-none focus:ring-1 focus:ring-neutral-300"
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status bar */}
      {destinations.length > 0 && (
        <div className="px-3 py-2 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-500">
          <span>{connectedCount} of {destinations.length} connected</span>
          {isRecording && liveCount > 0 && (
            <span className="text-green-600 font-medium">Streaming to {liveCount} platform{liveCount > 1 ? 's' : ''}</span>
          )}
        </div>
      )}
    </div>
  )
}
