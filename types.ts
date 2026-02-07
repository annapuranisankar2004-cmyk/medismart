
export interface UserProfile {
  name: string;
  age: string;
  phone: string;
  email: string;
  timestamp: string;
}

export interface MLInsights {
  interactionRisk: 'Low' | 'Moderate' | 'High';
  adherenceProbability: number; // 0 to 100%
  recommendation: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  time: string[];
  frequency: string;
  instructions: string;
  remainingPills: number;
  totalPills: number;
  category: 'Pain' | 'Heart' | 'Diabetes' | 'Vitamin' | 'Other';
  lastTaken?: string;
  insights?: MLInsights;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  type: 'text' | 'audio' | 'image-analysis';
  imageUrl?: string;
}

export enum Language {
  EN = 'English',
  TA = 'Tamil',
  HI = 'Hindi',
  ES = 'Spanish'
}

export enum AppTab {
  WELCOME = 'WELCOME',
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
  SCHEDULE = 'SCHEDULE',
  AI_ASSISTANT = 'AI_ASSISTANT',
  LIVE_CHAT = 'LIVE_CHAT',
  INSIGHTS = 'INSIGHTS',
  SETTINGS = 'SETTINGS'
}
