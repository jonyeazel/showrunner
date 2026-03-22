'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Send, MessageCircle, Users, Pin, Trash2 } from 'lucide-react'

export interface ChatMessage {
  id: string
  sender: string
  senderRole: 'host' | 'guest' | 'audience'
  message: string
  timestamp: number
  isPinned?: boolean
}

interface ChatPanelProps {
  messages: ChatMessage[]
  onSendMessage: (message: string) => void
  onPinMessage?: (messageId: string) => void
  onDeleteMessage?: (messageId: string) => void
  currentUserName?: string
  isHost?: boolean
}

export function ChatPanel({
  messages,
  onSendMessage,
  onPinMessage,
  onDeleteMessage,
  currentUserName = 'You',
  isHost = true,
}: ChatPanelProps) {
  const [newMessage, setNewMessage] = useState('')
  const [filter, setFilter] = useState<'all' | 'pinned'>('all')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (newMessage.trim()) {
      onSendMessage(newMessage.trim())
      setNewMessage('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const filteredMessages = filter === 'pinned' 
    ? messages.filter(m => m.isPinned)
    : messages

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const getRoleColor = (role: ChatMessage['senderRole']) => {
    switch (role) {
      case 'host': return 'text-amber-600'
      case 'guest': return 'text-blue-600'
      case 'audience': return 'text-neutral-500'
    }
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm flex flex-col h-80">
      {/* Header */}
      <div className="px-3 py-2 border-b border-neutral-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-neutral-600" />
          <h3 className="text-sm font-semibold text-neutral-900">Live Chat</h3>
          <span className="px-1.5 py-0.5 bg-neutral-100 rounded text-[10px] font-medium text-neutral-500">
            {messages.length}
          </span>
        </div>
        
        {/* Filter tabs */}
        <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-0.5">
          <button
            onClick={() => setFilter('all')}
            className={cn(
              'px-2 py-1 rounded text-[10px] font-medium transition-colors',
              filter === 'all' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
            )}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pinned')}
            className={cn(
              'px-2 py-1 rounded text-[10px] font-medium transition-colors flex items-center gap-1',
              filter === 'pinned' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
            )}
          >
            <Pin className="w-2.5 h-2.5" />
            Pinned
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {filteredMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-neutral-400">
            <Users className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-xs">No messages yet</p>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'group relative p-2 rounded-lg text-sm',
                msg.isPinned ? 'bg-amber-50 border border-amber-200' : 'bg-neutral-50',
                msg.sender === currentUserName && 'bg-blue-50'
              )}
            >
              <div className="flex items-center gap-2 mb-0.5">
                <span className={cn('font-medium text-xs', getRoleColor(msg.senderRole))}>
                  {msg.sender}
                </span>
                <span className="text-[10px] text-neutral-400">{formatTime(msg.timestamp)}</span>
                {msg.isPinned && <Pin className="w-2.5 h-2.5 text-amber-500" />}
              </div>
              <p className="text-neutral-700 text-xs leading-relaxed">{msg.message}</p>
              
              {/* Host actions */}
              {isHost && (
                <div className="absolute top-1 right-1 hidden group-hover:flex items-center gap-1">
                  {onPinMessage && (
                    <button
                      onClick={() => onPinMessage(msg.id)}
                      className="p-1 hover:bg-white rounded transition-colors"
                    >
                      <Pin className={cn('w-3 h-3', msg.isPinned ? 'text-amber-500' : 'text-neutral-400')} />
                    </button>
                  )}
                  {onDeleteMessage && (
                    <button
                      onClick={() => onDeleteMessage(msg.id)}
                      className="p-1 hover:bg-white rounded transition-colors"
                    >
                      <Trash2 className="w-3 h-3 text-neutral-400 hover:text-red-500" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-2 border-t border-neutral-200">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 text-sm bg-neutral-100 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-neutral-300"
          />
          <button
            onClick={handleSend}
            disabled={!newMessage.trim()}
            className="p-2 bg-neutral-900 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
