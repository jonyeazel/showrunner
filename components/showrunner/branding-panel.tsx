'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Palette, Type, Image, Check } from 'lucide-react'

export interface BrandingConfig {
  primaryColor: string
  accentColor: string
  fontFamily: string
  logoUrl?: string
  showName: string
  tagline?: string
}

const COLOR_PRESETS = [
  { name: 'Neutral', primary: '#171717', accent: '#737373' },
  { name: 'Ocean', primary: '#0369a1', accent: '#0ea5e9' },
  { name: 'Forest', primary: '#166534', accent: '#22c55e' },
  { name: 'Sunset', primary: '#c2410c', accent: '#f97316' },
  { name: 'Royal', primary: '#6d28d9', accent: '#a78bfa' },
  { name: 'Cherry', primary: '#be123c', accent: '#f43f5e' },
]

const FONT_OPTIONS = [
  { name: 'System', value: 'system-ui, sans-serif' },
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Geist', value: 'Geist, sans-serif' },
  { name: 'Mono', value: 'Geist Mono, monospace' },
]

interface BrandingPanelProps {
  config: BrandingConfig
  onConfigChange: (config: BrandingConfig) => void
}

export function BrandingPanel({ config, onConfigChange }: BrandingPanelProps) {
  const [activeTab, setActiveTab] = useState<'colors' | 'typography' | 'logo'>('colors')

  const updateConfig = (updates: Partial<BrandingConfig>) => {
    onConfigChange({ ...config, ...updates })
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm">
      {/* Header */}
      <div className="px-3 py-2 border-b border-neutral-200 flex items-center gap-2">
        <Palette className="w-4 h-4 text-neutral-600" />
        <h3 className="text-sm font-semibold text-neutral-900">Branding</h3>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-100">
        {[
          { id: 'colors', icon: Palette, label: 'Colors' },
          { id: 'typography', icon: Type, label: 'Type' },
          { id: 'logo', icon: Image, label: 'Logo' },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as typeof activeTab)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 px-2 py-2 text-[10px] font-medium transition-colors',
              activeTab === id
                ? 'text-neutral-900 border-b-2 border-neutral-900'
                : 'text-neutral-500 hover:text-neutral-700'
            )}
          >
            <Icon className="w-3 h-3" />
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-3">
        {activeTab === 'colors' && (
          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-medium text-neutral-500 uppercase tracking-wide mb-1.5 block">
                Color Preset
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => updateConfig({ primaryColor: preset.primary, accentColor: preset.accent })}
                    className={cn(
                      'flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[10px] font-medium transition-colors',
                      config.primaryColor === preset.primary
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    )}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.accent} 50%)` }}
                    />
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom color inputs */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-medium text-neutral-500 mb-1 block">Primary</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={config.primaryColor}
                    onChange={(e) => updateConfig({ primaryColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer border-0"
                  />
                  <input
                    type="text"
                    value={config.primaryColor}
                    onChange={(e) => updateConfig({ primaryColor: e.target.value })}
                    className="flex-1 px-2 py-1 text-[10px] font-mono bg-neutral-100 rounded border-0 focus:outline-none focus:ring-1 focus:ring-neutral-300"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-medium text-neutral-500 mb-1 block">Accent</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={config.accentColor}
                    onChange={(e) => updateConfig({ accentColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer border-0"
                  />
                  <input
                    type="text"
                    value={config.accentColor}
                    onChange={(e) => updateConfig({ accentColor: e.target.value })}
                    className="flex-1 px-2 py-1 text-[10px] font-mono bg-neutral-100 rounded border-0 focus:outline-none focus:ring-1 focus:ring-neutral-300"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'typography' && (
          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-medium text-neutral-500 uppercase tracking-wide mb-1.5 block">
                Font Family
              </label>
              <div className="space-y-1">
                {FONT_OPTIONS.map((font) => (
                  <button
                    key={font.name}
                    onClick={() => updateConfig({ fontFamily: font.value })}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-colors',
                      config.fontFamily === font.value
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    )}
                    style={{ fontFamily: font.value }}
                  >
                    <span className="text-xs">{font.name}</span>
                    {config.fontFamily === font.value && (
                      <Check className="w-3 h-3 text-neutral-900" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-medium text-neutral-500 uppercase tracking-wide mb-1.5 block">
                Show Name
              </label>
              <input
                type="text"
                value={config.showName}
                onChange={(e) => updateConfig({ showName: e.target.value })}
                placeholder="My Awesome Show"
                className="w-full px-3 py-2 text-xs bg-neutral-100 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-neutral-300"
              />
            </div>

            <div>
              <label className="text-[10px] font-medium text-neutral-500 uppercase tracking-wide mb-1.5 block">
                Tagline
              </label>
              <input
                type="text"
                value={config.tagline || ''}
                onChange={(e) => updateConfig({ tagline: e.target.value })}
                placeholder="The best podcast ever"
                className="w-full px-3 py-2 text-xs bg-neutral-100 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-neutral-300"
              />
            </div>
          </div>
        )}

        {activeTab === 'logo' && (
          <div className="space-y-3">
            <div className="aspect-video bg-neutral-100 rounded-lg flex items-center justify-center border-2 border-dashed border-neutral-300">
              {config.logoUrl ? (
                <img src={config.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <div className="text-center">
                  <Image className="w-8 h-8 mx-auto mb-2 text-neutral-400" />
                  <p className="text-xs text-neutral-500">Drop logo here</p>
                  <p className="text-[10px] text-neutral-400">PNG, SVG, or JPG</p>
                </div>
              )}
            </div>
            <button className="w-full px-3 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-lg text-xs font-medium text-neutral-700 transition-colors">
              Upload Logo
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
