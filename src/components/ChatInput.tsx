import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeColors } from '../constants/themes';

interface ChatInputProps {
  theme: ThemeColors;
  onSend: (text: string) => void;
  onStop: () => void;
  isGenerating: boolean;
  selectedModelName: string;
  onOpenSettings: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  theme,
  onSend,
  onStop,
  isGenerating,
  selectedModelName,
  onOpenSettings,
}) => {
  const [inputText, setInputText] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isGenerating) return;

    onSend(trimmed);
    setInputText('');
  };

  const handleKeyPress = (e: any) => {
    if (Platform.OS === 'web') {
      if (e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    }
  };

  const hasText = inputText.trim().length > 0;

  return (
    <View style={styles.outerContainer}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.surface,
            borderColor: isFocused ? theme.primary : theme.border,
          },
        ]}
      >
        {/* Top input row with multiline input */}
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask FitPulse about workouts, macros, meal plans, recovery... (Shift + Enter for new line)"
          placeholderTextColor={theme.textMuted}
          multiline
          maxLength={4000}
          onKeyPress={handleKeyPress}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.textInput,
            {
              color: theme.text,
            },
          ]}
          editable={!isGenerating}
        />

        {/* Bottom toolbar inside input card */}
        <View style={styles.bottomBar}>
          {/* Model chip trigger on left */}
          <TouchableOpacity
            onPress={onOpenSettings}
            style={[
              styles.modelChip,
              {
                backgroundColor: theme.surfaceLight,
                borderColor: theme.borderSubtle,
              },
            ]}
            activeOpacity={0.7}
          >
            <Ionicons name="sparkles" size={12} color={theme.primary} />
            <Text style={[styles.modelChipText, { color: theme.textMuted }]}>
              {selectedModelName}
            </Text>
          </TouchableOpacity>

          {/* Right Action Buttons */}
          <View style={styles.rightActions}>
            {hasText && !isGenerating && (
              <TouchableOpacity
                onPress={() => setInputText('')}
                style={styles.clearBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={17} color={theme.textMuted} />
              </TouchableOpacity>
            )}

            {isGenerating ? (
              <TouchableOpacity
                onPress={onStop}
                style={[styles.actionBtn, { backgroundColor: theme.danger }]}
                activeOpacity={0.8}
                accessibilityLabel="Stop Generating"
              >
                <Ionicons name="stop" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handleSend}
                disabled={!hasText}
                style={[
                  styles.actionBtn,
                  {
                    backgroundColor: hasText ? theme.primary : theme.surfaceLight,
                    opacity: hasText ? 1 : 0.45,
                  },
                ]}
                activeOpacity={0.8}
                accessibilityLabel="Send Message"
              >
                <Ionicons
                  name="arrow-up"
                  size={19}
                  color={hasText ? theme.primaryText : theme.textMuted}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Professional Footer Disclaimer */}
      <Text style={[styles.disclaimerText, { color: theme.textMuted }]}>
        FitPulse provides AI fitness & nutrition guidance. Consult a physician before starting intense diets or workouts.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    maxWidth: 860,
    width: '100%',
    alignSelf: 'center',
  },
  container: {
    borderRadius: 18,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  textInput: {
    fontSize: 15,
    lineHeight: 22,
    minHeight: 48,
    maxHeight: 140,
    paddingTop: 0,
    paddingBottom: 8,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  modelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  modelChipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearBtn: {
    padding: 4,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclaimerText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.8,
  },
});
