import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { ChatMessage } from '../types/chat';
import { ThemeColors } from '../constants/themes';

interface MessageBubbleProps {
  message: ChatMessage;
  theme: ThemeColors;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, theme }) => {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState<boolean | null>(null);
  const isUser = message.role === 'user';

  const handleCopyMessage = async (textToCopy: string) => {
    try {
      await Clipboard.setStringAsync(textToCopy);
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy text:', e);
    }
  };

  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View
      style={[
        styles.rowWrapper,
        isUser ? styles.userRowWrapper : styles.botRowWrapper,
      ]}
    >
      {/* Bot Avatar */}
      {!isUser && (
        <View
          style={[
            styles.avatarBox,
            {
              backgroundColor: theme.primaryLight,
              borderColor: theme.primary + '50',
            },
          ]}
        >
          <Ionicons name="fitness" size={15} color={theme.primary} />
        </View>
      )}

      {/* Main Message Bubble */}
      <View
        style={[
          styles.bubble,
          isUser
            ? [
                styles.userBubble,
                {
                  backgroundColor: theme.userBubble,
                  borderColor: theme.userBubbleBorder,
                },
              ]
            : [
                styles.botBubble,
                {
                  backgroundColor: theme.botBubble,
                  borderColor: theme.botBubbleBorder,
                },
              ],
        ]}
      >
        {/* Bot Name Badge above message */}
        {!isUser && (
          <View style={styles.botBadgeRow}>
            <Text style={[styles.botBadgeName, { color: theme.primary }]}>FitPulse AI</Text>
            <Text style={[styles.botBadgeDot, { color: theme.textMuted }]}>•</Text>
            <Text style={[styles.botBadgeTime, { color: theme.textMuted }]}>
              {formattedTime}
            </Text>
          </View>
        )}

        {/* Content */}
        {isUser ? (
          <Text style={[styles.userText, { color: theme.userBubbleText }]}>
            {message.text}
          </Text>
        ) : (
          <RenderFormattedContent
            text={message.text}
            theme={theme}
            onCopyCode={handleCopyMessage}
          />
        )}

        {/* Footer for User / Bot actions */}
        {isUser ? (
          <View style={styles.userFooterRow}>
            <Text style={styles.userTimeText}>{formattedTime}</Text>
          </View>
        ) : (
          <View
            style={[
              styles.botFooterRow,
              { borderTopColor: theme.borderSubtle },
            ]}
          >
            {/* Feedback Buttons */}
            <View style={styles.feedbackRow}>
              <TouchableOpacity
                onPress={() => setLiked(liked === true ? null : true)}
                style={styles.iconAction}
                activeOpacity={0.6}
              >
                <Ionicons
                  name={liked === true ? 'thumbs-up' : 'thumbs-up-outline'}
                  size={13}
                  color={liked === true ? theme.primary : theme.textMuted}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setLiked(liked === false ? null : false)}
                style={styles.iconAction}
                activeOpacity={0.6}
              >
                <Ionicons
                  name={liked === false ? 'thumbs-down' : 'thumbs-down-outline'}
                  size={13}
                  color={liked === false ? theme.danger : theme.textMuted}
                />
              </TouchableOpacity>
            </View>

            {/* Copy Button */}
            <TouchableOpacity
              onPress={() => handleCopyMessage(message.text)}
              style={[
                styles.copyBtn,
                { backgroundColor: theme.surfaceLight },
              ]}
              activeOpacity={0.7}
            >
              <Ionicons
                name={copied ? 'checkmark' : 'copy-outline'}
                size={12}
                color={copied ? theme.success : theme.textMuted}
              />
              <Text
                style={[
                  styles.copyBtnText,
                  { color: copied ? theme.success : theme.textMuted },
                ]}
              >
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* User Avatar */}
      {isUser && (
        <View
          style={[
            styles.avatarBox,
            {
              backgroundColor: theme.userBubble + '25',
              borderColor: theme.userBubbleBorder,
            },
          ]}
        >
          <Ionicons name="person" size={14} color="#38BDF8" />
        </View>
      )}
    </View>
  );
};

/**
 * Rich parser for markdown elements: headers, code blocks, bold, lists, quotes
 */
const RenderFormattedContent: React.FC<{
  text: string;
  theme: ThemeColors;
  onCopyCode: (code: string) => void;
}> = ({ text, theme, onCopyCode }) => {
  const codeBlockRegex = /```([a-zA-Z0-9_\-+]*)\n([\s\S]*?)```/g;
  const elements: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    const textBefore = text.slice(lastIndex, match.index);
    if (textBefore.trim()) {
      elements.push(
        <RenderTextBlocks key={`txt-${lastIndex}`} content={textBefore} theme={theme} />
      );
    }

    const language = match[1] || 'code';
    const codeContent = match[2].trimEnd();
    const codeKey = `code-${match.index}`;

    elements.push(
      <CodeBlockView
        key={codeKey}
        language={language}
        code={codeContent}
        theme={theme}
        onCopy={() => onCopyCode(codeContent)}
      />
    );

    lastIndex = match.index + match[0].length;
  }

  const remainingText = text.slice(lastIndex);
  if (remainingText.trim() || elements.length === 0) {
    elements.push(
      <RenderTextBlocks key={`txt-${lastIndex}`} content={remainingText} theme={theme} />
    );
  }

  return <View style={styles.contentColumn}>{elements}</View>;
};

/**
 * Parses normal text into paragraph lines, headers, quotes, bullet points
 */
const RenderTextBlocks: React.FC<{ content: string; theme: ThemeColors }> = ({
  content,
  theme,
}) => {
  const lines = content.split('\n');

  return (
    <View style={styles.textBlockContainer}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <View key={idx} style={{ height: 6 }} />;
        }

        // Header 4, 3, 2, 1
        if (trimmed.startsWith('#### ')) {
          const clean = trimmed.replace('#### ', '').replace(/^\*\*|\*\*$/g, '');
          return (
            <Text
              key={idx}
              style={[styles.header3, { color: theme.textSecondary, marginTop: 6, fontWeight: '700' }]}
            >
              {parseInlineFormatting(clean, theme)}
            </Text>
          );
        }
        if (trimmed.startsWith('### ')) {
          const clean = trimmed.replace('### ', '').replace(/^\*\*|\*\*$/g, '');
          return (
            <Text
              key={idx}
              style={[styles.header3, { color: theme.primary, marginTop: 8, fontWeight: '700' }]}
            >
              {parseInlineFormatting(clean, theme)}
            </Text>
          );
        }
        if (trimmed.startsWith('## ')) {
          const clean = trimmed.replace('## ', '').replace(/^\*\*|\*\*$/g, '');
          return (
            <Text
              key={idx}
              style={[styles.header2, { color: theme.text, marginTop: 10, fontWeight: '700' }]}
            >
              {parseInlineFormatting(clean, theme)}
            </Text>
          );
        }
        if (trimmed.startsWith('# ')) {
          const clean = trimmed.replace('# ', '').replace(/^\*\*|\*\*$/g, '');
          return (
            <Text
              key={idx}
              style={[styles.header1, { color: theme.text, marginTop: 12, fontWeight: '800' }]}
            >
              {parseInlineFormatting(clean, theme)}
            </Text>
          );
        }

        // Horizontal rule
        if (trimmed === '---' || trimmed === '***') {
          return (
            <View
              key={idx}
              style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
            />
          );
        }

        // Blockquote
        if (trimmed.startsWith('> ')) {
          const quoteContent = trimmed.replace('> ', '');
          return (
            <View
              key={idx}
              style={[
                styles.quoteBox,
                {
                  borderLeftColor: theme.primary,
                  backgroundColor: theme.surfaceLight + '40',
                },
              ]}
            >
              <Text style={[styles.quoteText, { color: theme.textSecondary }]}>
                {parseInlineFormatting(quoteContent, theme)}
              </Text>
            </View>
          );
        }

        // Bullet point
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const bulletText = trimmed.substring(2);
          return (
            <View key={idx} style={styles.bulletRow}>
              <View style={[styles.bulletDot, { backgroundColor: theme.primary }]} />
              <Text style={[styles.bodyText, { color: theme.botBubbleText, flex: 1 }]}>
                {parseInlineFormatting(bulletText, theme)}
              </Text>
            </View>
          );
        }

        // Numbered list
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numberedMatch) {
          return (
            <View key={idx} style={styles.bulletRow}>
              <Text style={[styles.listNumber, { color: theme.primary }]}>
                {numberedMatch[1]}.
              </Text>
              <Text style={[styles.bodyText, { color: theme.botBubbleText, flex: 1 }]}>
                {parseInlineFormatting(numberedMatch[2], theme)}
              </Text>
            </View>
          );
        }

        // Normal paragraph
        return (
          <Text
            key={idx}
            style={[styles.bodyText, { color: theme.botBubbleText, marginVertical: 2 }]}
          >
            {parseInlineFormatting(trimmed, theme)}
          </Text>
        );
      })}
    </View>
  );
};

/**
 * Handles inline formatting: **bold**, `code`, *italics*
 */
function parseInlineFormatting(rawText: string, theme: ThemeColors) {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*.*?\*\*|`.*?`|\*.*?\*)/g;
  let lastIdx = 0;
  let m: RegExpExecArray | null;

  while ((m = regex.exec(rawText)) !== null) {
    if (m.index > lastIdx) {
      parts.push(rawText.substring(lastIdx, m.index));
    }
    const token = m[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <Text key={`b-${m.index}`} style={{ fontWeight: '700', color: theme.text }}>
          {token.slice(2, -2)}
        </Text>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <Text
          key={`c-${m.index}`}
          style={[
            styles.inlineCode,
            {
              backgroundColor: theme.codeBackground,
              borderColor: theme.codeBorder,
              color: theme.accent,
            },
          ]}
        >
          {token.slice(1, -1)}
        </Text>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <Text key={`i-${m.index}`} style={{ fontStyle: 'italic', color: theme.textSecondary }}>
          {token.slice(1, -1)}
        </Text>
      );
    }
    lastIdx = m.index + token.length;
  }

  if (lastIdx < rawText.length) {
    parts.push(rawText.substring(lastIdx));
  }

  return parts.length > 0 ? parts : rawText;
}

/**
 * Sleek Code Block with macOS traffic lights and copy action
 */
const CodeBlockView: React.FC<{
  language: string;
  code: string;
  theme: ThemeColors;
  onCopy: () => void;
}> = ({ language, code, theme, onCopy }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View
      style={[
        styles.codeContainer,
        {
          backgroundColor: theme.codeBackground,
          borderColor: theme.codeBorder,
        },
      ]}
    >
      <View
        style={[
          styles.codeHeader,
          {
            backgroundColor: theme.codeHeader,
            borderBottomColor: theme.codeBorder,
          },
        ]}
      >
        {/* macOS window dots */}
        <View style={styles.trafficLights}>
          <View style={[styles.trafficDot, { backgroundColor: '#EF4444' }]} />
          <View style={[styles.trafficDot, { backgroundColor: '#F59E0B' }]} />
          <View style={[styles.trafficDot, { backgroundColor: '#10B981' }]} />
          <Text style={[styles.codeLanguage, { color: theme.textMuted }]}>
            {language.toUpperCase() || 'CODE'}
          </Text>
        </View>

        <TouchableOpacity onPress={handleCopy} style={styles.copyCodeBtn} activeOpacity={0.7}>
          <Ionicons
            name={copied ? 'checkmark' : 'copy-outline'}
            size={12}
            color={copied ? theme.success : theme.textMuted}
          />
          <Text
            style={[
              styles.copyCodeText,
              { color: copied ? theme.success : theme.textMuted },
            ]}
          >
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled={true}>
        <Text
          style={[
            styles.codeSnippet,
            {
              color: '#38BDF8',
              fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
            },
          ]}
          selectable
        >
          {code}
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  rowWrapper: {
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 16,
  },
  userRowWrapper: {
    justifyContent: 'flex-end',
  },
  botRowWrapper: {
    justifyContent: 'flex-start',
  },
  avatarBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 2,
  },
  userBubble: {
    borderTopRightRadius: 4,
    borderWidth: 1,
  },
  botBubble: {
    borderTopLeftRadius: 4,
    borderWidth: 1,
  },
  botBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  botBadgeName: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  botBadgeDot: {
    fontSize: 10,
  },
  botBadgeTime: {
    fontSize: 11,
  },
  userText: {
    fontSize: 14.5,
    lineHeight: 22,
    fontWeight: '400',
  },
  contentColumn: {
    gap: 4,
  },
  textBlockContainer: {
    gap: 2,
  },
  bodyText: {
    fontSize: 14.5,
    lineHeight: 22,
  },
  header1: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  header2: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  header3: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 10,
    width: '100%',
  },
  quoteBox: {
    borderLeftWidth: 3,
    paddingLeft: 10,
    paddingVertical: 5,
    marginVertical: 4,
    borderRadius: 4,
  },
  quoteText: {
    fontSize: 13.5,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginVertical: 2,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 8,
  },
  listNumber: {
    fontSize: 14,
    fontWeight: '700',
    width: 22,
    marginTop: 1,
  },
  inlineCode: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12.5,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
    borderWidth: 0.5,
  },
  codeContainer: {
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  codeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  trafficLights: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trafficDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  codeLanguage: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginLeft: 6,
  },
  copyCodeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  copyCodeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  codeSnippet: {
    padding: 12,
    fontSize: 13,
    lineHeight: 20,
  },
  userFooterRow: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  userTimeText: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.7)',
  },
  botFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconAction: {
    padding: 2,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  copyBtnText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
