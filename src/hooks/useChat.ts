import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AppSettings, ChatMessage, ChatSession } from '../types/chat';
import {
  DEFAULT_SETTINGS,
  loadStoredSessions,
  saveStoredSessions,
  loadStoredSettings,
  saveStoredSettings,
  createNewSession,
} from '../utils/storage';
import { sendGeminiChat } from '../api/gemini';
import * as Haptics from 'expo-haptics';

export function useChat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Initialize data on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const [{ sessions: loadedSessions, activeSessionId: loadedActiveId }, loadedSettings] =
          await Promise.all([loadStoredSessions(), loadStoredSettings()]);

        if (isMounted) {
          setSessions(loadedSessions);
          setActiveSessionId(loadedActiveId);
          setSettings(loadedSettings);
        }
      } catch (e) {
        console.error('Failed to init useChat:', e);
      } finally {
        if (isMounted) setIsInitializing(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // Save sessions whenever they change
  useEffect(() => {
    if (!isInitializing && sessions.length > 0) {
      saveStoredSessions(sessions, activeSessionId);
    }
  }, [sessions, activeSessionId, isInitializing]);

  // Current active session
  const activeSession = useMemo(() => {
    return sessions.find((s) => s.id === activeSessionId) || sessions[0] || null;
  }, [sessions, activeSessionId]);

  const messages =
    activeSession && Array.isArray(activeSession.messages)
      ? activeSession.messages
      : [];

  // Update Settings
  const updateSettings = useCallback(
    async (newSettings: Partial<AppSettings>) => {
      setSettings((prev) => {
        const updated = { ...prev, ...newSettings };
        saveStoredSettings(updated);
        return updated;
      });
    },
    []
  );

  // Start a new chat session
  const startNewSession = useCallback(() => {
    const newSess = createNewSession();
    setSessions((prev) => [newSess, ...prev]);
    setActiveSessionId(newSess.id);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  }, []);

  // Switch session
  const switchSession = useCallback((sessionId: string) => {
    setActiveSessionId(sessionId);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  }, []);

  // Delete session
  const deleteSession = useCallback((sessionId: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      if (filtered.length === 0) {
        const fresh = createNewSession();
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      return filtered;
    });
    setActiveSessionId((curr) => {
      if (curr === sessionId) {
        const remaining = sessions.filter((s) => s.id !== sessionId);
        return remaining[0]?.id || '';
      }
      return curr;
    });
  }, [sessions]);

  // Helper to generate a clean title from the first message
  const extractTitleFromPrompt = (prompt: string): string => {
    const clean = prompt.replace(/[#*`_~]/g, '').trim();
    if (clean.length <= 32) return clean;
    return clean.substring(0, 32) + '...';
  };

  // Send message handler
  const sendMessage = useCallback(
    async (userText: string) => {
      const trimmed = userText.trim();
      if (!trimmed || isGenerating || !activeSessionId) return;

      setErrorBanner(null);

      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {}

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
      };

      const currentMessages = messages;
      const newMessages = [...currentMessages, userMsg];

      // Update session with new user message and title if first message
      setSessions((prevSessions) =>
        prevSessions.map((s) => {
          if (s.id === activeSessionId) {
            const isFirst = s.messages.length === 0;
            return {
              ...s,
              title: isFirst ? extractTitleFromPrompt(trimmed) : s.title,
              messages: newMessages,
              updatedAt: Date.now(),
            };
          }
          return s;
        })
      );

      setIsGenerating(true);

      const abortCtrl = new AbortController();
      abortControllerRef.current = abortCtrl;

      try {
        const res = await sendGeminiChat({
          messages: newMessages,
          settings,
          signal: abortCtrl.signal,
        });

        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          role: 'model',
          text: res.text,
          timestamp: Date.now(),
        };

        setSessions((prevSessions) =>
          prevSessions.map((s) => {
            if (s.id === activeSessionId) {
              return {
                ...s,
                messages: [...s.messages, botMsg],
                updatedAt: Date.now(),
              };
            }
            return s;
          })
        );

        try {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {}
      } catch (err: any) {
        if (err.name === 'AbortError') {
          const stoppedMsg: ChatMessage = {
            id: `bot-stop-${Date.now()}`,
            role: 'model',
            text: '*[Response stopped by user]*',
            timestamp: Date.now(),
          };
          setSessions((prevSessions) =>
            prevSessions.map((s) =>
              s.id === activeSessionId
                ? { ...s, messages: [...s.messages, stoppedMsg], updatedAt: Date.now() }
                : s
            )
          );
        } else {
          const errMsg = err?.message || 'Failed to generate response';
          setErrorBanner(errMsg);

          const errorMsg: ChatMessage = {
            id: `bot-err-${Date.now()}`,
            role: 'model',
            text: `❌ **Error**: ${errMsg}`,
            timestamp: Date.now(),
            isError: true,
          };

          setSessions((prevSessions) =>
            prevSessions.map((s) =>
              s.id === activeSessionId
                ? { ...s, messages: [...s.messages, errorMsg], updatedAt: Date.now() }
                : s
            )
          );

          try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          } catch {}
        }
      } finally {
        setIsGenerating(false);
        abortControllerRef.current = null;
      }
    },
    [activeSessionId, messages, settings, isGenerating]
  );

  // Stop currently generating response
  const stopGenerating = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
  }, []);

  // Clear chat history of active session
  const clearCurrentChat = useCallback(() => {
    if (!activeSessionId) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId ? { ...s, messages: [], title: 'New Conversation' } : s
      )
    );
  }, [activeSessionId]);

  return {
    sessions,
    activeSessionId,
    activeSession,
    messages,
    settings,
    isGenerating,
    isInitializing,
    errorBanner,
    setErrorBanner,
    sendMessage,
    stopGenerating,
    clearCurrentChat,
    startNewSession,
    switchSession,
    deleteSession,
    updateSettings,
  };
}
