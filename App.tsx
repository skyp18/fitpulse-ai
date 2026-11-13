import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useChat } from './src/hooks/useChat';
import { THEMES } from './src/constants/themes';
import { ChatHeader } from './src/components/ChatHeader';
import { MessageBubble } from './src/components/MessageBubble';
import { TypingIndicator } from './src/components/TypingIndicator';
import { QuickPrompts } from './src/components/QuickPrompts';
import { ChatInput } from './src/components/ChatInput';
import { SettingsModal } from './src/components/SettingsModal';
import { Sidebar } from './src/components/Sidebar';
import { ChatMessage } from './src/types/chat';
import { GEMINI_MODELS } from './src/constants/models';

export default function App() {
  return (
    <SafeAreaProvider>
      <MainChatScreen />
    </SafeAreaProvider>
  );
}

function MainChatScreen() {
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 860;

  const {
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
  } = useChat();

  const [settingsVisible, setSettingsVisible] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(isLargeScreen);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const flatListRef = useRef<FlatList<ChatMessage>>(null);
  const isNearBottomRef = useRef(true);
  const theme = THEMES[settings.theme] || THEMES.dark;

  // Track scroll position to conditionally show "Scroll to Bottom" button
  const handleScroll = (event: any) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    const distanceToBottom =
      contentSize.height - layoutMeasurement.height - contentOffset.y;
    const isClose = distanceToBottom < 120;
    isNearBottomRef.current = isClose;

    // Show button if user scrolled up more than 150px
    setShowScrollBottom(!isClose && contentOffset.y > 150);
  };

  const scrollToBottom = (animated = true) => {
    flatListRef.current?.scrollToEnd({ animated });
    setShowScrollBottom(false);
    isNearBottomRef.current = true;
  };

  // Only auto-scroll on new messages if user was already near the bottom
  useEffect(() => {
    if (messages.length > 0 && isNearBottomRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 80);
    }
  }, [messages.length, isGenerating]);

  // Adjust sidebar state when window resizes
  useEffect(() => {
    if (isLargeScreen) {
      setSidebarOpen(true);
    }
  }, [isLargeScreen]);

  const handleToggleTheme = () => {
    const cycle: Record<'dark' | 'midnight' | 'light', 'dark' | 'midnight' | 'light'> = {
      dark: 'midnight',
      midnight: 'light',
      light: 'dark',
    };
    updateSettings({ theme: cycle[settings.theme] });
  };

  const currentModel =
    GEMINI_MODELS.find((m) => m.id === settings.selectedModel) || GEMINI_MODELS[0];

  if (isInitializing) {
    return (
      <View style={[styles.loadingScreen, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Loading FitPulse AI...
        </Text>
      </View>
    );
  }

  const hasApiKey = Boolean(settings.apiKey && settings.apiKey.trim().length > 0);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        {
          backgroundColor: theme.background,
        },
      ]}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <StatusBar style={settings.theme === 'light' ? 'dark' : 'light'} />

      <View style={styles.appRow}>
        {/* Desktop Sidebar (inline) */}
        {isLargeScreen && sidebarOpen && (
          <Sidebar
            theme={theme}
            sessions={sessions}
            activeSessionId={activeSessionId}
            onSelectSession={switchSession}
            onNewSession={startNewSession}
            onDeleteSession={deleteSession}
            onOpenSettings={() => setSettingsVisible(true)}
            settings={settings}
            isMobileDrawer={false}
          />
        )}

        {/* Mobile Sidebar (Modal Drawer) */}
        {!isLargeScreen && (
          <Modal
            visible={sidebarOpen}
            animationType="fade"
            transparent={true}
            onRequestClose={() => setSidebarOpen(false)}
          >
            <View style={styles.mobileOverlay}>
              <Sidebar
                theme={theme}
                sessions={sessions}
                activeSessionId={activeSessionId}
                onSelectSession={switchSession}
                onNewSession={startNewSession}
                onDeleteSession={deleteSession}
                onOpenSettings={() => setSettingsVisible(true)}
                onCloseSidebar={() => setSidebarOpen(false)}
                settings={settings}
                isMobileDrawer={true}
              />
              <TouchableOpacity
                style={styles.mobileBackdrop}
                onPress={() => setSidebarOpen(false)}
                activeOpacity={1}
              />
            </View>
          </Modal>
        )}

        {/* Main Conversation Column */}
        <View style={styles.mainColumn}>
          {/* Header */}
          <ChatHeader
            theme={theme}
            settings={settings}
            onOpenSettings={() => setSettingsVisible(true)}
            onClearChat={clearCurrentChat}
            onToggleTheme={handleToggleTheme}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onNewChat={startNewSession}
            messages={messages}
            sessionTitle={activeSession?.title || 'FitPulse AI'}
          />

          {/* Error Banner */}
          {errorBanner && (
            <View
              style={[
                styles.bannerContainer,
                { backgroundColor: theme.danger + '20', borderColor: theme.danger },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color={theme.danger} />
              <Text style={[styles.bannerText, { color: theme.danger }]} numberOfLines={2}>
                {errorBanner}
              </Text>
              <TouchableOpacity onPress={() => setErrorBanner(null)} style={styles.bannerClose}>
                <Ionicons name="close" size={16} color={theme.danger} />
              </TouchableOpacity>
            </View>
          )}

          {/* Chat Messages / Prompt Starters */}
          <KeyboardAvoidingView
            style={styles.chatViewport}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.centeredContainer}>
              {messages.length === 0 ? (
                <QuickPrompts
                  theme={theme}
                  onSelectPrompt={sendMessage}
                  onOpenSettings={() => setSettingsVisible(true)}
                  hasApiKey={hasApiKey}
                />
              ) : (
                <View style={styles.listWrapper}>
                  <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => <MessageBubble message={item} theme={theme} />}
                    style={styles.flatList}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={true}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                    ListFooterComponent={
                      isGenerating ? <TypingIndicator theme={theme} /> : undefined
                    }
                  />

                  {/* Floating Scroll to Bottom Button */}
                  {showScrollBottom && (
                    <TouchableOpacity
                      onPress={() => scrollToBottom(true)}
                      style={[
                        styles.scrollToBottomBtn,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.border,
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="arrow-down" size={15} color={theme.primary} />
                      <Text style={[styles.scrollToBottomText, { color: theme.text }]}>
                        Jump to latest
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            {/* Input Bar */}
            <ChatInput
              theme={theme}
              onSend={sendMessage}
              onStop={stopGenerating}
              isGenerating={isGenerating}
              selectedModelName={currentModel.name}
              onOpenSettings={() => setSettingsVisible(true)}
            />
          </KeyboardAvoidingView>
        </View>
      </View>

      {/* Settings Modal */}
      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        settings={settings}
        onSaveSettings={updateSettings}
        theme={theme}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    height: Platform.OS === 'web' ? ('100vh' as any) : '100%',
    overflow: 'hidden',
  },
  appRow: {
    flex: 1,
    flexDirection: 'row',
    height: '100%',
    overflow: 'hidden',
  },
  mainColumn: {
    flex: 1,
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  chatViewport: {
    flex: 1,
    flexDirection: 'column',
    overflow: 'hidden',
  },
  centeredContainer: {
    flex: 1,
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  listWrapper: {
    flex: 1,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  flatList: {
    flex: 1,
    width: '100%',
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 28,
    flexGrow: 1,
  },
  scrollToBottomBtn: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 20,
  },
  scrollToBottomText: {
    fontSize: 12,
    fontWeight: '600',
  },
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '600',
  },
  bannerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  bannerText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '500',
  },
  bannerClose: {
    padding: 4,
  },
  mobileOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  mobileBackdrop: {
    flex: 1,
  },
});
