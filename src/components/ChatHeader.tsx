import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { ThemeColors } from '../constants/themes';
import { AppSettings, ChatMessage } from '../types/chat';
import { GEMINI_MODELS } from '../constants/models';

interface ChatHeaderProps {
  theme: ThemeColors;
  settings: AppSettings;
  onOpenSettings: () => void;
  onClearChat: () => void;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onNewChat: () => void;
  messages: ChatMessage[];
  sessionTitle: string;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  theme,
  settings,
  onOpenSettings,
  onClearChat,
  onToggleTheme,
  onToggleSidebar,
  onNewChat,
  messages,
  sessionTitle,
}) => {
  const currentModel =
    GEMINI_MODELS.find((m) => m.id === settings.selectedModel) || GEMINI_MODELS[0];

  const hasMessages = Boolean(messages && messages.length > 0);

  const handleExportChat = async () => {
    if (!hasMessages) return;

    const transcript = messages
      .map((m) => {
        const sender = m.role === 'user' ? '👤 Athlete' : '⚡ FitPulse AI';
        return `### ${sender} (${new Date(m.timestamp).toLocaleTimeString()}):\n${m.text}\n`;
      })
      .join('\n---\n\n');

    await Clipboard.setStringAsync(transcript);
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    if (Platform.OS === 'web') {
      alert('Conversation transcript copied to clipboard!');
    } else {
      Alert.alert('Exported', 'Full conversation transcript copied to clipboard!');
    }
  };

  const handleConfirmClear = () => {
    if (!hasMessages) return;

    if (Platform.OS === 'web') {
      if (window.confirm('Clear all messages in this conversation?')) {
        onClearChat();
      }
    } else {
      Alert.alert(
        'Clear Chat',
        'Are you sure you want to clear all messages in this conversation?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Clear', style: 'destructive', onPress: onClearChat },
        ]
      );
    }
  };

  const isLive = Boolean(settings.apiKey && settings.apiKey.trim().length > 0);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
        },
      ]}
    >
      {/* Left: Sidebar Toggle & Title */}
      <View style={styles.leftRow}>
        <TouchableOpacity
          onPress={onToggleSidebar}
          style={[styles.iconButton, { backgroundColor: theme.surfaceLight }]}
          activeOpacity={0.7}
          accessibilityLabel="Toggle Sidebar"
        >
          <Ionicons name="menu" size={20} color={theme.text} />
        </TouchableOpacity>

        <View style={styles.titleInfo}>
          <Text style={[styles.sessionTitleText, { color: theme.text }]} numberOfLines={1}>
            {sessionTitle || 'FitPulse AI'}
          </Text>

          <TouchableOpacity
            onPress={onOpenSettings}
            activeOpacity={0.7}
            style={styles.modelBadgeRow}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isLive ? theme.success : theme.warning },
              ]}
            />
            <Text style={[styles.modelBadgeText, { color: theme.textMuted }]}>
              {currentModel.name}
            </Text>
            <Ionicons name="chevron-down" size={10} color={theme.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Right: Actions */}
      <View style={styles.rightRow}>
        {/* New Chat */}
        <TouchableOpacity
          onPress={onNewChat}
          style={[styles.iconButton, { backgroundColor: theme.surfaceLight }]}
          activeOpacity={0.7}
          accessibilityLabel="New Chat"
        >
          <Ionicons name="create-outline" size={18} color={theme.primary} />
        </TouchableOpacity>

        {/* Export / Share */}
        {hasMessages && (
          <TouchableOpacity
            onPress={handleExportChat}
            style={[styles.iconButton, { backgroundColor: theme.surfaceLight }]}
            activeOpacity={0.7}
            accessibilityLabel="Export Chat"
          >
            <Ionicons name="share-outline" size={17} color={theme.textSecondary} />
          </TouchableOpacity>
        )}

        {/* Clear Chat */}
        {hasMessages && (
          <TouchableOpacity
            onPress={handleConfirmClear}
            style={[styles.iconButton, { backgroundColor: theme.surfaceLight }]}
            activeOpacity={0.7}
            accessibilityLabel="Clear Chat"
          >
            <Ionicons name="trash-outline" size={17} color={theme.danger} />
          </TouchableOpacity>
        )}

        {/* Theme Toggle */}
        <TouchableOpacity
          onPress={onToggleTheme}
          style={[styles.iconButton, { backgroundColor: theme.surfaceLight }]}
          activeOpacity={0.7}
          accessibilityLabel="Toggle Theme"
        >
          <Ionicons
            name={
              settings.theme === 'dark'
                ? 'moon'
                : settings.theme === 'midnight'
                ? 'planet'
                : 'sunny'
            }
            size={17}
            color={theme.textSecondary}
          />
        </TouchableOpacity>

        {/* Settings */}
        <TouchableOpacity
          onPress={onOpenSettings}
          style={[styles.iconButton, { backgroundColor: theme.primaryLight }]}
          activeOpacity={0.7}
          accessibilityLabel="Settings"
        >
          <Ionicons name="settings-sharp" size={17} color={theme.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  titleInfo: {
    justifyContent: 'center',
    flex: 1,
  },
  sessionTitleText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  modelBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  modelBadgeText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
