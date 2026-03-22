'use client'

import { cn } from '@/lib/utils'
import { LayoutGrid, User, Users, Monitor, PenTool, Sparkles } from 'lucide-react'
import type { ViewMode, LayoutMode } from '@/lib/types'

export interface ScenePreset {
  id: string
  name: string
  viewMode: ViewMode
  layoutMode: LayoutMode
  icon: React.ReactNode
  description: string
}

const DEFAULT_PRESETS: ScenePreset[] = [
  {
    id: 'solo-overlay',
    name: 'Solo Broadcast',
    viewMode: 'single',
    layoutMode: 'overlay',
    icon: <User className="w-4 h-4" />,
    description: 'Full-screen host with overlay graphics',
  },
  {
    id: 'solo-segmented',
    name: 'Solo Clean',
    viewMode: 'single',
    layoutMode: 'segmented',
    icon: <User className="w-4 h-4" />,
    description: 'Host in frame with clean layout',
  },
  {
    id: 'interview',
    name: 'Interview',
    viewMode: 'two',
    layoutMode: 'segmented',
    icon: <Users className="w-4 h-4" />,
    description: 'Side-by-side host and guest',
  },
  {
    id: 'panel',
    name: 'Panel Discussion',
    viewMode: 'four',
    layoutMode: 'segmented',
    icon: <LayoutGrid className="w-4 h-4" />,
    description: 'Grid layout for multiple guests',
  },
  {
    id: 'presentation',
    name: 'Presentation',
    viewMode: 'screenshare',
    layoutMode: 'segmented',
    icon: <Monitor className="w-4 h-4" />,
    description: 'Screen share with presenter PiP',
  },
  {
    id: 'workshop',
    name: 'Workshop',
    viewMode: 'whiteboard',
    layoutMode: 'segmented',
    icon: <PenTool className="w-4 h-4" />,
    description: 'Interactive whiteboard mode',
  },
]

interface ScenePresetsProps {
  currentViewMode: ViewMode
  currentLayoutMode: LayoutMode
  onSelectPreset: (viewMode: ViewMode, layoutMode: LayoutMode) => void
  presets?: ScenePreset[]
}

export function ScenePresets({
  currentViewMode,
  currentLayoutMode,
  onSelectPreset,
  presets = DEFAULT_PRESETS,
}: ScenePresetsProps) {
  const isActive = (preset: ScenePreset) => 
    preset.viewMode === currentViewMode && preset.layoutMode === currentLayoutMode

  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm">
      {/* Header */}
      <div className="px-3 py-2 border-b border-neutral-200 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-neutral-600" />
        <h3 className="text-sm font-semibold text-neutral-900">Scene Presets</h3>
      </div>

      {/* Presets grid */}
      <div className="p-2 grid grid-cols-2 gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelectPreset(preset.viewMode, preset.layoutMode)}
            className={cn(
              'flex flex-col items-start gap-1 p-2.5 rounded-lg border text-left transition-all',
              isActive(preset)
                ? 'bg-neutral-900 border-neutral-900 text-white'
                : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 hover:border-neutral-300'
            )}
          >
            <div className={cn(
              'p-1.5 rounded-md',
              isActive(preset) ? 'bg-white/20' : 'bg-white'
            )}>
              {preset.icon}
            </div>
            <div>
              <p className="text-[11px] font-semibold leading-tight">{preset.name}</p>
              <p className={cn(
                'text-[9px] leading-tight mt-0.5',
                isActive(preset) ? 'text-white/70' : 'text-neutral-500'
              )}>
                {preset.description}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Keyboard hint */}
      <div className="px-3 py-1.5 border-t border-neutral-100">
        <p className="text-[9px] text-neutral-400 text-center">
          Press 1-6 to quick switch scenes
        </p>
      </div>
    </div>
  )
}
