import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeColors } from '../constants/themes';
import { SUGGESTED_PROMPTS } from '../constants/models';

interface QuickPromptsProps {
  theme: ThemeColors;
  onSelectPrompt: (promptText: string) => void;
  onOpenSettings: () => void;
  hasApiKey: boolean;
}

export const QuickPrompts: React.FC<QuickPromptsProps> = ({
  theme,
  onSelectPrompt,
  onOpenSettings,
  hasApiKey,
}) => {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.contentWrapper}>
        {/* Hero Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.heroIconBox,
              {
                backgroundColor: theme.primaryLight,
                borderColor: theme.primary + '50',
              },
            ]}
          >
            <Ionicons name="fitness" size={28} color={theme.primary} />
          </View>

          <Text style={[styles.heroTitle, { color: theme.text }]}>
            Your AI Fitness & Nutrition Strategist
          </Text>
          <Text style={[styles.heroSubtitle, { color: theme.textMuted }]}>
            Custom workout splits, precision macro tracking, and science-backed nutrition powered by Gemini.
          </Text>

          {/* Feature Badges */}
          <View style={styles.pillRow}>
            <View
              style={[
                styles.pill,
                { backgroundColor: theme.surfaceLight, borderColor: theme.borderSubtle },
              ]}
            >
              <Ionicons name="barbell-outline" size={13} color={theme.primary} />
              <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                Custom Workouts
              </Text>
            </View>
            <View
              style={[
                styles.pill,
                { backgroundColor: theme.surfaceLight, borderColor: theme.borderSubtle },
              ]}
            >
              <Ionicons name="nutrition-outline" size={13} color={theme.accent} />
              <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                Macro & Meal Plans
              </Text>
            </View>
            <View
              style={[
                styles.pill,
                { backgroundColor: theme.surfaceLight, borderColor: theme.borderSubtle },
              ]}
            >
              <Ionicons name="heart-outline" size={13} color={theme.success} />
              <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                Recovery & Sleep
              </Text>
            </View>
          </View>

          {/* API Key Reminder Banner if not set */}
          {!hasApiKey && (
            <TouchableOpacity
              onPress={onOpenSettings}
              activeOpacity={0.8}
              style={[
                styles.apiKeyBanner,
                {
                  backgroundColor: theme.warning + '12',
                  borderColor: theme.warning + '35',
                },
              ]}
            >
              <View
                style={[
                  styles.warningIconBox,
                  { backgroundColor: theme.warning + '25' },
                ]}
              >
                <Ionicons name="key-outline" size={16} color={theme.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.bannerTitle, { color: theme.warning }]}>
                  Demo Simulation Mode Active
                </Text>
                <Text style={[styles.bannerSubtitle, { color: theme.textSecondary }]}>
                  Tap to add your free Google Gemini API key for live unbounded reasoning.
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={theme.warning} />
            </TouchableOpacity>
          )}
        </View>

        {/* Suggested Prompts Section */}
        <View style={styles.promptsSection}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
            Quick Starters
          </Text>

          <View style={styles.cardsGrid}>
            {SUGGESTED_PROMPTS.flatMap((group) => group.prompts).map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => onSelectPrompt(prompt)}
                activeOpacity={0.7}
                style={[
                  styles.promptCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.promptCardText, { color: theme.text }]}>
                  {prompt}
                </Text>
                <View
                  style={[
                    styles.promptCardArrow,
                    { backgroundColor: theme.surfaceLight },
                  ]}
                >
                  <Ionicons name="arrow-up" size={14} color={theme.primary} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 24,
  },
  contentWrapper: {
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    padding: 24,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 24,
  },
  heroIconBox: {
    width: 62,
    height: 62,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  apiKeyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    width: '100%',
  },
  warningIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  bannerSubtitle: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  promptsSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  promptCard: {
    flexBasis: Platform.OS === 'web' ? '48.5%' : '100%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  promptCardText: {
    fontSize: 13.5,
    fontWeight: '500',
    lineHeight: 18,
    flex: 1,
  },
  promptCardArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
