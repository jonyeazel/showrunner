'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import type { ShowRundown, QuoteCapture } from '@/lib/types'
import { Check, Clock, MessageSquareQuote, ChevronRight, Sparkles, Play, Timer } from 'lucide-react'

interface RundownPanelProps {
  rundown: ShowRundown
  currentTopicIndex: number
  quotes: QuoteCapture[]
  onTopicClick?: (index: number) => void
  topicStartTime?: number | null
  topicDuration?: number
  isRecording?: boolean
  className?: string
}

export function RundownPanel({
  rundown,
  currentTopicIndex,
  quotes,
  onTopicClick,
  topicStartTime,
  topicDuration = 20,
  isRecording,
  className
}: RundownPanelProps) {
  const [timeRemaining, setTimeRemaining] = useState(topicDuration)
  const currentTopic = rundown.topics[currentTopicIndex]
  const totalSeconds = rundown.topics.reduce((sum, t) => sum + (t.durationSeconds || 20), 0)
  const completedSeconds = rundown.topics
    .slice(0, currentTopicIndex)
    .reduce((sum, t) => sum + (t.durationSeconds || 20), 0)
  
  // Update countdown timer
  useEffect(() => {
    if (!topicStartTime || !isRecording) {
      setTimeRemaining(topicDuration)
      return
    }
    
    const interval = setInterval(() => {
      const elapsed = (Date.now() - topicStartTime) / 1000
      const remaining = Math.max(0, topicDuration - elapsed)
      setTimeRemaining(Math.ceil(remaining))
    }, 100)
    
    return () => clearInterval(interval)
  }, [topicStartTime, topicDuration, isRecording])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`
  }

  return (
    <div className={cn('w-72 flex flex-col bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden', className)}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-neutral-100 bg-neutral-50/50">
        <h2 className="text-sm font-semibold text-neutral-900 truncate">{rundown.episodeTitle}</h2>
        <div className="flex items-center gap-3 mt-1">
          <div className="flex items-center gap-1 text-xs text-neutral-500">
            <Clock className="w-3 h-3" />
            <span>{Math.floor(completedSeconds / 60)}:{(completedSeconds % 60).toString().padStart(2, '0')} / {Math.floor(totalSeconds / 60)}:{(totalSeconds % 60).toString().padStart(2, '0')}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-neutral-500">
            <MessageSquareQuote className="w-3 h-3" />
            <span>{quotes.length}</span>
          </div>
        </div>
      </div>
      
      {/* Topic Timer - prominent countdown */}
      {isRecording && topicStartTime && (
        <div className="px-4 py-3 bg-neutral-900 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-white/60" />
              <span className="text-xs text-white/60 uppercase tracking-wide">Topic Timer</span>
            </div>
            <span className={cn(
              'text-2xl font-mono font-bold tabular-nums',
              timeRemaining <= 5 ? 'text-red-400 animate-pulse' : 'text-white'
            )}>
              {formatTime(timeRemaining)}
            </span>
          </div>
          {/* Progress bar */}
          <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
            <div 
              className={cn(
                'h-full rounded-full transition-all duration-100',
                timeRemaining <= 5 ? 'bg-red-400' : 'bg-white'
              )}
              style={{ width: `${(timeRemaining / topicDuration) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Topics list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {rundown.topics.map((topic, index) => {
          const isActive = index === currentTopicIndex
          const isCompleted = topic.status === 'completed'
          const topicQuotes = quotes.filter(q => q.topicId === topic.id)

          return (
            <button
              key={topic.id}
              onClick={() => onTopicClick?.(index)}
              className={cn(
                'w-full text-left p-2.5 rounded-xl transition-all',
                isActive 
                  ? 'bg-neutral-900 text-white' 
                  : isCompleted 
                    ? 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                    : 'hover:bg-neutral-100 text-neutral-700'
              )}
            >
              <div className="flex items-start gap-2">
                <div className={cn(
                  'w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5',
                  isActive 
                    ? 'bg-white text-neutral-900' 
                    : isCompleted 
                      ? 'bg-green-500 text-white'
                      : 'bg-neutral-200 text-neutral-600'
                )}>
                  {isCompleted ? <Check className="w-3 h-3" /> : index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className={cn(
                      'text-sm font-medium truncate',
                      isActive ? 'text-white' : isCompleted ? 'text-neutral-500' : 'text-neutral-800'
                    )}>
                      {topic.title}
                    </span>
                    {isActive && <ChevronRight className="w-3 h-3 text-white/60 flex-shrink-0" />}
                  </div>
                  {topic.durationSeconds && (
                    <span className={cn(
                      'text-[10px]',
                      isActive ? 'text-white/60' : 'text-neutral-400'
                    )}>
                      {topic.durationSeconds}s
                    </span>
                  )}
                  {topicQuotes.length > 0 && (
                    <div className={cn(
                      'flex items-center gap-1 mt-1 text-[10px]',
                      isActive ? 'text-amber-300' : 'text-amber-600'
                    )}>
                      <MessageSquareQuote className="w-2.5 h-2.5" />
                      <span>{topicQuotes.length} quote{topicQuotes.length > 1 ? 's' : ''}</span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Current insight */}
      {rundown.currentInsight && (
        <div className="p-3 border-t border-neutral-100 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-neutral-700 leading-relaxed">{rundown.currentInsight}</p>
          </div>
        </div>
      )}

      {/* Talking points for current topic */}
      {currentTopic?.talkingPoints && currentTopic.talkingPoints.length > 0 && (
        <div className="p-3 border-t border-neutral-100">
          <h4 className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider mb-2">Talking Points</h4>
          <ul className="space-y-1.5">
            {currentTopic.talkingPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-neutral-600">
                <span className="w-1 h-1 rounded-full bg-neutral-400 flex-shrink-0 mt-1.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
