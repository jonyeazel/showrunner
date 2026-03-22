'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Scissors, Star, Clock, Trash2, Download, Play } from 'lucide-react'

export interface ClipMarker {
  id: string
  label: string
  timestamp: number
  duration?: number
  type: 'highlight' | 'clip' | 'quote'
}

interface ClipMarkerPanelProps {
  markers: ClipMarker[]
  currentTime: number
  onAddMarker: (type: ClipMarker['type']) => void
  onDeleteMarker: (id: string) => void
  onSeekTo?: (timestamp: number) => void
  isRecording: boolean
}

export function ClipMarkerPanel({
  markers,
  currentTime,
  onAddMarker,
  onDeleteMarker,
  onSeekTo,
  isRecording,
}: ClipMarkerPanelProps) {
  const [selectedType, setSelectedType] = useState<ClipMarker['type']>('highlight')

  const formatTimestamp = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000)
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getTypeIcon = (type: ClipMarker['type']) => {
    switch (type) {
      case 'highlight': return <Star className="w-3 h-3" />
      case 'clip': return <Scissors className="w-3 h-3" />
      case 'quote': return <span className="text-[10px] font-bold">{'"'}</span>
    }
  }

  const getTypeColor = (type: ClipMarker['type']) => {
    switch (type) {
      case 'highlight': return 'bg-amber-100 text-amber-700 border-amber-200'
      case 'clip': return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'quote': return 'bg-blue-100 text-blue-700 border-blue-200'
    }
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm">
      {/* Header */}
      <div className="px-3 py-2 border-b border-neutral-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scissors className="w-4 h-4 text-neutral-600" />
          <h3 className="text-sm font-semibold text-neutral-900">Clip Markers</h3>
        </div>
        <span className="text-[10px] text-neutral-500">{markers.length} markers</span>
      </div>

      {/* Quick add buttons */}
      <div className="p-2 border-b border-neutral-100">
        <div className="flex items-center gap-1">
          {(['highlight', 'clip', 'quote'] as const).map((type) => (
            <button
              key={type}
              onClick={() => {
                setSelectedType(type)
                onAddMarker(type)
              }}
              disabled={!isRecording}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition-all border',
                isRecording
                  ? cn(
                      'hover:scale-[1.02] active:scale-[0.98]',
                      selectedType === type
                        ? getTypeColor(type)
                        : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100'
                    )
                  : 'opacity-40 cursor-not-allowed bg-neutral-50 text-neutral-400 border-neutral-200'
              )}
            >
              {getTypeIcon(type)}
              <span className="capitalize">{type}</span>
            </button>
          ))}
        </div>
        {isRecording && (
          <p className="text-[10px] text-neutral-400 text-center mt-1.5">
            Press H for highlight, C for clip, Q for quote
          </p>
        )}
      </div>

      {/* Markers list */}
      <div className="max-h-48 overflow-y-auto">
        {markers.length === 0 ? (
          <div className="py-6 text-center text-neutral-400">
            <Clock className="w-6 h-6 mx-auto mb-1 opacity-50" />
            <p className="text-xs">No markers yet</p>
            <p className="text-[10px] mt-0.5">Add markers during recording</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {markers.map((marker) => (
              <div
                key={marker.id}
                className="group flex items-center gap-2 px-3 py-2 hover:bg-neutral-50 transition-colors"
              >
                <div className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center',
                  getTypeColor(marker.type)
                )}>
                  {getTypeIcon(marker.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-neutral-900 truncate">
                    {marker.label}
                  </p>
                  <p className="text-[10px] text-neutral-500">
                    {formatTimestamp(marker.timestamp)}
                    {marker.duration && ` • ${Math.round(marker.duration / 1000)}s`}
                  </p>
                </div>

                <div className="hidden group-hover:flex items-center gap-1">
                  {onSeekTo && (
                    <button
                      onClick={() => onSeekTo(marker.timestamp)}
                      className="p-1 hover:bg-neutral-200 rounded transition-colors"
                    >
                      <Play className="w-3 h-3 text-neutral-500" />
                    </button>
                  )}
                  <button
                    onClick={() => onDeleteMarker(marker.id)}
                    className="p-1 hover:bg-red-100 rounded transition-colors"
                  >
                    <Trash2 className="w-3 h-3 text-neutral-400 hover:text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Export button */}
      {markers.length > 0 && (
        <div className="p-2 border-t border-neutral-200">
          <button className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-medium transition-colors">
            <Download className="w-3.5 h-3.5" />
            Export Markers
          </button>
        </div>
      )}
    </div>
  )
}
