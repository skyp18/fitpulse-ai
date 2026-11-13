import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, ChatMessage, ChatSession } from '../types/chat';

const SESSIONS_STORAGE_KEY = '@expo_chatbot_sessions_v2';
const ACTIVE_SESSION_KEY = '@expo_chatbot_active_session_v2';
const SETTINGS_STORAGE_KEY = '@expo_chatbot_settings_v2';

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
  selectedModel: 'gemini-2.5-flash',
  persona: 'coach',
  customInstruction: '',
  temperature: 0.7,
  theme: 'dark',
  useMockFallback: true,
};

export function createNewSession(initialTitle = 'New Conversation'): ChatSession {
  const now = Date.now();
  return {
    id: `session_${now}_${Math.random().toString(36).substring(2, 7)}`,
    title: initialTitle,
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

export async function loadStoredSessions(): Promise<{
  sessions: ChatSession[];
  activeSessionId: string;
}> {
  try {
    const [rawSessions, activeId] = await Promise.all([
      AsyncStorage.getItem(SESSIONS_STORAGE_KEY),
      AsyncStorage.getItem(ACTIVE_SESSION_KEY),
    ]);

    let sessions: ChatSession[] = [];
    if (rawSessions) {
      const parsed = JSON.parse(rawSessions);
      if (Array.isArray(parsed)) {
        sessions = parsed.map((s) => ({
          ...s,
          messages: Array.isArray(s.messages) ? s.messages : [],
        }));
      }
    }

    if (sessions.length === 0) {
      const defaultSession = createNewSession();
      sessions = [defaultSession];
      await AsyncStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
      await AsyncStorage.setItem(ACTIVE_SESSION_KEY, defaultSession.id);
      return { sessions, activeSessionId: defaultSession.id };
    }

    const currentActiveId =
      activeId && sessions.some((s) => s.id === activeId)
        ? activeId
        : sessions[0].id;

    return { sessions, activeSessionId: currentActiveId };
  } catch (error) {
    console.error('Failed to load sessions from storage:', error);
    const fallback = createNewSession();
    return { sessions: [fallback], activeSessionId: fallback.id };
  }
}

export async function saveStoredSessions(
  sessions: ChatSession[],
  activeSessionId?: string
): Promise<void> {
  try {
    await AsyncStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    if (activeSessionId) {
      await AsyncStorage.setItem(ACTIVE_SESSION_KEY, activeSessionId);
    }
  } catch (error) {
    console.error('Failed to save sessions to storage:', error);
  }
}

export async function loadStoredSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      apiKey: parsed.apiKey || process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
    };
  } catch (error) {
    console.error('Failed to load settings from storage:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveStoredSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings to storage:', error);
  }
}
