import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Linking,
  Switch,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeColors } from '../constants/themes';
import { AppSettings, GeminiModelId, SystemPersona } from '../types/chat';
import { GEMINI_MODELS, PERSONAS } from '../constants/models';
import { testGeminiApiKey } from '../api/gemini';
import * as Haptics from 'expo-haptics';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (newSettings: Partial<AppSettings>) => void;
  theme: ThemeColors;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  onClose,
  settings,
  onSaveSettings,
  theme,
}) => {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [showKey, setShowKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState<GeminiModelId>(settings.selectedModel);
  const [persona, setPersona] = useState<SystemPersona>(settings.persona);
  const [customInstruction, setCustomInstruction] = useState(settings.customInstruction);
  const [selectedTheme, setSelectedTheme] = useState<'dark' | 'midnight' | 'light'>(
    settings.theme
  );
  const [useMockFallback, setUseMockFallback] = useState(settings.useMockFallback);

  // Testing Key State
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ valid: boolean; message: string } | null>(
    null
  );

  const handleTestKey = async () => {
    if (!apiKey.trim()) {
      setTestResult({ valid: false, message: 'Please enter an API key first.' });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    const res = await testGeminiApiKey(apiKey.trim());
    setIsTesting(false);

    if (res.valid) {
      setTestResult({ valid: true, message: 'API key is valid and connected to Gemini!' });
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
    } else {
      setTestResult({ valid: false, message: res.error || 'Invalid API key' });
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}
    }
  };

  const handleSave = () => {
    onSaveSettings({
      apiKey: apiKey.trim(),
      selectedModel,
      persona,
      customInstruction: customInstruction.trim(),
      theme: selectedTheme,
      useMockFallback,
    });
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onClose();
  };

  const openGeminiConsole = () => {
    Linking.openURL('https://aistudio.google.com/app/apikey');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalContainer,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="settings-sharp" size={20} color={theme.primary} />
              <Text style={[styles.headerTitle, { color: theme.text }]}>Settings & Models</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={theme.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Google Gemini API Key Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Google Gemini API Key
                </Text>
                <TouchableOpacity onPress={openGeminiConsole} style={styles.getKeyLink}>
                  <Text style={[styles.getKeyLinkText, { color: theme.primary }]}>
                    Get Free Key ↗
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.inputBox,
                  {
                    backgroundColor: theme.surfaceLight,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Ionicons name="key" size={18} color={theme.primary} style={styles.inputIcon} />
                <TextInput
                  value={apiKey}
                  onChangeText={(val) => {
                    setApiKey(val);
                    setTestResult(null);
                  }}
                  placeholder="Paste your Gemini API key (AIzaSy...)"
                  placeholderTextColor={theme.textMuted}
                  secureTextEntry={!showKey}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.textInput, { color: theme.text }]}
                />
                <TouchableOpacity onPress={() => setShowKey(!showKey)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showKey ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.textMuted}
                  />
                </TouchableOpacity>
              </View>

              {/* Test Button & Result */}
              <View style={styles.testRow}>
                <TouchableOpacity
                  onPress={handleTestKey}
                  disabled={isTesting}
                  style={[
                    styles.testBtn,
                    {
                      backgroundColor: theme.primary + '20',
                      borderColor: theme.primary,
                    },
                  ]}
                >
                  {isTesting ? (
                    <ActivityIndicator size="small" color={theme.primary} />
                  ) : (
                    <>
                      <Ionicons name="shield-checkmark" size={14} color={theme.primary} />
                      <Text style={[styles.testBtnText, { color: theme.primary }]}>
                        Test Connection
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                {testResult && (
                  <View
                    style={[
                      styles.testResultBadge,
                      {
                        backgroundColor: testResult.valid
                          ? theme.success + '20'
                          : theme.danger + '20',
                        borderColor: testResult.valid ? theme.success : theme.danger,
                      },
                    ]}
                  >
                    <Ionicons
                      name={testResult.valid ? 'checkmark-circle' : 'alert-circle'}
                      size={14}
                      color={testResult.valid ? theme.success : theme.danger}
                    />
                    <Text
                      style={[
                        styles.testResultText,
                        { color: testResult.valid ? theme.success : theme.danger },
                      ]}
                      numberOfLines={2}
                    >
                      {testResult.message}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Model Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Select Model</Text>
              <View style={styles.modelsGrid}>
                {GEMINI_MODELS.map((item) => {
                  const isSelected = selectedModel === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => setSelectedModel(item.id)}
                      activeOpacity={0.8}
                      style={[
                        styles.modelCard,
                        {
                          backgroundColor: isSelected
                            ? theme.primary + '15'
                            : theme.surfaceLight,
                          borderColor: isSelected ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <View style={styles.modelCardTop}>
                        <Text
                          style={[
                            styles.modelName,
                            { color: isSelected ? theme.primary : theme.text },
                          ]}
                        >
                          {item.name}
                        </Text>
                        <View
                          style={[
                            styles.badgePill,
                            {
                              backgroundColor: isSelected
                                ? theme.primary
                                : theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.badgeText,
                              {
                                color: isSelected
                                  ? theme.primaryText
                                  : theme.textSecondary,
                              },
                            ]}
                          >
                            {item.badge}
                          </Text>
                        </View>
                      </View>
                      <Text
                        style={[styles.modelDesc, { color: theme.textMuted }]}
                        numberOfLines={2}
                      >
                        {item.description}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Persona Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>AI Persona</Text>
              <View style={styles.personaGrid}>
                {PERSONAS.map((p) => {
                  const isSelected = persona === p.id;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      onPress={() => setPersona(p.id)}
                      activeOpacity={0.8}
                      style={[
                        styles.personaCard,
                        {
                          backgroundColor: isSelected
                            ? theme.accent + '20'
                            : theme.surfaceLight,
                          borderColor: isSelected ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={p.icon as any}
                        size={18}
                        color={isSelected ? theme.accent : theme.textMuted}
                      />
                      <Text
                        style={[
                          styles.personaTitle,
                          { color: isSelected ? theme.accent : theme.text },
                        ]}
                      >
                        {p.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Custom Instruction Box */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Custom System Instructions
              </Text>
              <TextInput
                value={customInstruction}
                onChangeText={setCustomInstruction}
                placeholder="Optional: Add fitness & dietary rules (e.g. 'I am vegan', 'Lower-back injury, avoid deadlifts', 'Target 160g protein daily')..."
                placeholderTextColor={theme.textMuted}
                multiline
                style={[
                  styles.customInstructionInput,
                  {
                    backgroundColor: theme.surfaceLight,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            {/* Appearance Theme */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Theme</Text>
              <View style={styles.themeRow}>
                {(['dark', 'midnight', 'light'] as const).map((t) => {
                  const isSelected = selectedTheme === t;
                  return (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setSelectedTheme(t)}
                      style={[
                        styles.themeButton,
                        {
                          backgroundColor: isSelected
                            ? theme.primary + '20'
                            : theme.surfaceLight,
                          borderColor: isSelected ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          t === 'dark'
                            ? 'moon'
                            : t === 'midnight'
                            ? 'planet'
                            : 'sunny'
                        }
                        size={16}
                        color={isSelected ? theme.primary : theme.textMuted}
                      />
                      <Text
                        style={[
                          styles.themeButtonText,
                          { color: isSelected ? theme.primary : theme.text },
                        ]}
                      >
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Fallback Simulation Toggle */}
            <View
              style={[
                styles.toggleCard,
                {
                  backgroundColor: theme.surfaceLight,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.toggleTitle, { color: theme.text }]}>
                  Demo Fallback Simulation
                </Text>
                <Text style={[styles.toggleDesc, { color: theme.textMuted }]}>
                  Generate smart simulated replies if no API key is provided or offline.
                </Text>
              </View>
              <Switch
                value={useMockFallback}
                onValueChange={setUseMockFallback}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </ScrollView>

          {/* Footer Save Button */}
          <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-done" size={20} color={theme.primaryText} />
              <Text style={[styles.saveBtnText, { color: theme.primaryText }]}>
                Save Changes
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContainer: {
    maxHeight: '90%',
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  scrollArea: {
    flexGrow: 0,
  },
  scrollContent: {
    padding: 20,
    gap: 20,
  },
  section: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  getKeyLink: {
    padding: 2,
  },
  getKeyLinkText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 48,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  eyeBtn: {
    padding: 6,
  },
  testRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  testBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  testResultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
  },
  testResultText: {
    fontSize: 12,
    fontWeight: '500',
  },
  modelsGrid: {
    gap: 8,
  },
  modelCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  modelCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modelName: {
    fontSize: 14,
    fontWeight: '700',
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  modelDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  personaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  personaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  personaTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  customInstructionInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 13,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  themeButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  toggleTitle: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  toggleDesc: {
    fontSize: 11.5,
    marginTop: 2,
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
