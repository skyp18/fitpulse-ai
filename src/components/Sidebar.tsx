import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeColors } from '../constants/themes';
import { AppSettings, ChatSession } from '../types/chat';
import { GEMINI_MODELS } from '../constants/models';

interface SidebarProps {
  theme: ThemeColors;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onOpenSettings: () => void;
  onCloseSidebar?: () => void;
  settings: AppSettings;
  isMobileDrawer?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  theme,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onOpenSettings,
  onCloseSidebar,
  settings,
  isMobileDrawer = false,
}) => {
  const currentModel =
    GEMINI_MODELS.find((m) => m.id === settings.selectedModel) || GEMINI_MODELS[0];

  const handleDelete = (id: string, title: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Delete conversation "${title}"?`)) {
        onDeleteSession(id);
      }
    } else {
      Alert.alert('Delete Chat', `Are you sure you want to delete "${title}"?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDeleteSession(id) },
      ]);
    }
  };

  const isLive = Boolean(settings.apiKey && settings.apiKey.trim().length > 0);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.sidebarBackground,
          borderRightColor: theme.border,
        },
      ]}
    >
      {/* Brand Header */}
      <View style={[styles.headerRow, { borderBottomColor: theme.borderSubtle }]}>
        <View style={styles.brandRow}>
          <View
            style={[
              styles.logoIconBox,
              { backgroundColor: theme.primary + '20', borderColor: theme.primary },
            ]}
          >
            <Ionicons name="fitness" size={18} color={theme.primary} />
          </View>
          <View>
            <Text style={[styles.brandTitle, { color: theme.text }]}>FitPulse AI</Text>
            <Text style={[styles.brandSubtitle, { color: theme.textMuted }]}>
              v2.5 • Fitness & Nutrition AI
            </Text>
          </View>
        </View>

        {isMobileDrawer && onCloseSidebar && (
          <TouchableOpacity onPress={onCloseSidebar} style={styles.closeDrawerBtn}>
            <Ionicons name="close" size={22} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* New Chat Button */}
      <View style={styles.actionSection}>
        <TouchableOpacity
          onPress={() => {
            onNewSession();
            if (isMobileDrawer && onCloseSidebar) onCloseSidebar();
          }}
          activeOpacity={0.8}
          style={[
            styles.newChatBtn,
            {
              backgroundColor: theme.surfaceLight,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.newChatInner}>
            <Ionicons name="add" size={18} color={theme.primary} />
            <Text style={[styles.newChatText, { color: theme.text }]}>New Plan</Text>
          </View>
          <Text style={[styles.shortcutHint, { color: theme.textMuted }]}>⌘N</Text>
        </TouchableOpacity>
      </View>

      {/* Conversations List */}
      <View style={styles.listSection}>
        <Text style={[styles.sectionHeading, { color: theme.textMuted }]}>
          Recent Chats ({sessions.length})
        </Text>

        <ScrollView
          style={styles.sessionsScroll}
          contentContainerStyle={styles.sessionsContent}
          showsVerticalScrollIndicator={false}
        >
          {sessions.map((sess) => {
            const isActive = sess.id === activeSessionId;
            return (
              <TouchableOpacity
                key={sess.id}
                onPress={() => {
                  onSelectSession(sess.id);
                  if (isMobileDrawer && onCloseSidebar) onCloseSidebar();
                }}
                activeOpacity={0.7}
                style={[
                  styles.sessionItem,
                  {
                    backgroundColor: isActive
                      ? theme.sidebarItemActive
                      : 'transparent',
                    borderColor: isActive ? theme.primary + '40' : 'transparent',
                  },
                ]}
              >
                <Ionicons
                  name={isActive ? 'chatbubble-ellipses' : 'chatbubble-outline'}
                  size={15}
                  color={isActive ? theme.primary : theme.textMuted}
                />

                <Text
                  style={[
                    styles.sessionTitle,
                    {
                      color: isActive ? theme.text : theme.textSecondary,
                      fontWeight: isActive ? '600' : '400',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {sess.title}
                </Text>

                {sessions.length > 1 && (
                  <TouchableOpacity
                    onPress={() => handleDelete(sess.id, sess.title)}
                    style={styles.deleteItemBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="trash-outline" size={13} color={theme.textMuted} />
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Bottom Profile / Settings Box */}
      <View style={[styles.bottomCard, { borderTopColor: theme.borderSubtle }]}>
        <TouchableOpacity
          onPress={() => {
            onOpenSettings();
            if (isMobileDrawer && onCloseSidebar) onCloseSidebar();
          }}
          activeOpacity={0.8}
          style={[styles.profileButton, { backgroundColor: theme.surfaceLight }]}
        >
          <View style={styles.profileLeft}>
            <View
              style={[
                styles.modelPill,
                {
                  backgroundColor: isLive ? theme.success + '20' : theme.warning + '20',
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: isLive ? theme.success : theme.warning },
                ]}
              />
            </View>
            <View>
              <Text style={[styles.profileTitle, { color: theme.text }]}>
                {currentModel.name}
              </Text>
              <Text style={[styles.profileSub, { color: theme.textMuted }]}>
                {isLive ? 'Online • Live API' : 'Demo Mode Active'}
              </Text>
            </View>
          </View>

          <Ionicons name="settings-outline" size={18} color={theme.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 260,
    height: '100%',
    borderRightWidth: 1,
    flexDirection: 'column',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  closeDrawerBtn: {
    padding: 4,
  },
  actionSection: {
    padding: 12,
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  newChatInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newChatText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  shortcutHint: {
    fontSize: 11,
    fontWeight: '500',
  },
  listSection: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  sectionHeading: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  sessionsScroll: {
    flex: 1,
  },
  sessionsContent: {
    gap: 3,
  },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  sessionTitle: {
    flex: 1,
    fontSize: 13,
  },
  deleteItemBtn: {
    padding: 2,
    opacity: 0.7,
  },
  bottomCard: {
    padding: 12,
    borderTopWidth: 1,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modelPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  profileTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  profileSub: {
    fontSize: 10.5,
  },
});
