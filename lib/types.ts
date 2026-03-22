export interface Topic {
  id: string
  title: string
  talkingPoints?: string[]
  durationSeconds?: number
  status: 'upcoming' | 'active' | 'completed'
}

export interface QuoteCapture {
  id: string
  text: string
  timestamp: number | string
  topicId: string | null
}

export interface ShowRundown {
  episodeTitle: string
  topics: Topic[]
  currentInsight?: string
  suggestedTransition?: string | null
  quotes?: QuoteCapture[]
  detectedTopicIndex?: number | null
}

export interface Sponsor {
  id: string
  name: string
  logoUrl?: string
}

export type ViewMode = 'single' | 'two' | 'three' | 'four' | 'five' | 'whiteboard' | 'screenshare'

export type LayoutMode = 'overlay' | 'segmented'

export interface Guest {
  id: string
  name: string
  stream?: MediaStream | null
  isHost: boolean
  isMuted: boolean
  isVideoOff: boolean
}

export interface RecordingData {
  blob: Blob
  duration: number
  startTime: number
  endTime: number
}

export interface Participant {
  id: string
  name: string
  role: 'host' | 'guest' | 'producer'
  avatar?: string
  isConnected: boolean
  isMuted: boolean
  isVideoOff: boolean
  isSpeaking: boolean
}

export interface SoundEffect {
  id: string
  name: string
  icon: string
  shortcut?: string
}

export interface ShowrunnerState {
  isRecording: boolean
  isListening: boolean
  isBuilding: boolean
  rundown: ShowRundown | null
  transcript: string
  currentTopicIndex: number
  viewMode: ViewMode
  sponsors: Sponsor[]
  featuredSponsor: Sponsor | null
  brandName: string
}
