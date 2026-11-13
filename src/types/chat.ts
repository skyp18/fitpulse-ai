export type Role = 'user' | 'model' | 'system';

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  timestamp: number;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export type GeminiModelId =
  | 'gemini-2.5-flash'
  | 'gemini-1.5-flash'
  | 'gemini-1.5-pro'
  | 'gemini-2.0-flash';

export interface ModelOption {
  id: GeminiModelId;
  name: string;
  description: string;
  badge: string;
}

export type SystemPersona =
  | 'coach'
  | 'nutritionist'
  | 'fatloss'
  | 'mobility'
  | 'quick';

export interface PersonaOption {
  id: SystemPersona;
  title: string;
  instruction: string;
  icon: string;
}

export interface AppSettings {
  apiKey: string;
  selectedModel: GeminiModelId;
  persona: SystemPersona;
  customInstruction: string;
  temperature: number;
  theme: 'dark' | 'midnight' | 'light';
  useMockFallback: boolean;
}
