export interface ThemeColors {
  background: string;
  surface: string;
  surfaceLight: string;
  surfaceHighlight: string;
  border: string;
  borderSubtle: string;
  primary: string;
  primaryText: string;
  primaryLight: string;
  accent: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  userBubble: string;
  userBubbleBorder: string;
  userBubbleText: string;
  botBubble: string;
  botBubbleBorder: string;
  botBubbleText: string;
  codeBackground: string;
  codeHeader: string;
  codeBorder: string;
  inputBackground: string;
  danger: string;
  success: string;
  warning: string;
  chipBackground: string;
  sidebarBackground: string;
  sidebarItemActive: string;
}

export const THEMES: Record<'dark' | 'midnight' | 'light', ThemeColors> = {
  dark: {
    background: '#070B0E', // Deep Athletic Carbon
    surface: '#0F151B',
    surfaceLight: '#16202A',
    surfaceHighlight: '#1E2C3A',
    border: '#1F2E3C',
    borderSubtle: '#141D26',
    primary: '#10B981', // Energetic Emerald / Mint
    primaryText: '#022C22',
    primaryLight: 'rgba(16, 185, 129, 0.15)',
    accent: '#06B6D4', // Cyan accent
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#64748B',
    userBubble: '#059669', // Deep Emerald user bubble
    userBubbleBorder: '#047857',
    userBubbleText: '#FFFFFF',
    botBubble: '#0F1821',
    botBubbleBorder: '#1E2C3A',
    botBubbleText: '#F1F5F9',
    codeBackground: '#04070A',
    codeHeader: '#0B1218',
    codeBorder: '#1A2733',
    inputBackground: '#0D131A',
    danger: '#F43F5E',
    success: '#10B981',
    warning: '#F59E0B',
    chipBackground: '#121C26',
    sidebarBackground: '#06090D',
    sidebarItemActive: 'rgba(16, 185, 129, 0.14)',
  },
  midnight: {
    background: '#08060D', // Deep Neon Flame
    surface: '#120F1F',
    surfaceLight: '#1E1833',
    surfaceHighlight: '#2A2247',
    border: '#2C224C',
    borderSubtle: '#1C1533',
    primary: '#F59E0B', // Energetic Amber Flame
    primaryText: '#451A03',
    primaryLight: 'rgba(245, 158, 11, 0.15)',
    accent: '#EC4899',
    text: '#FFFBEB',
    textSecondary: '#FDE68A',
    textMuted: '#9CA3AF',
    userBubble: '#D97706',
    userBubbleBorder: '#B45309',
    userBubbleText: '#FFFFFF',
    botBubble: '#141124',
    botBubbleBorder: '#2E2254',
    botBubbleText: '#FAF5FF',
    codeBackground: '#090714',
    codeHeader: '#16102B',
    codeBorder: '#32255C',
    inputBackground: '#141026',
    danger: '#FB7185',
    success: '#34D399',
    warning: '#FBBF24',
    chipBackground: '#1A1430',
    sidebarBackground: '#05040A',
    sidebarItemActive: 'rgba(245, 158, 11, 0.15)',
  },
  light: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceLight: '#F1F5F9',
    surfaceHighlight: '#E2E8F0',
    border: '#E2E8F0',
    borderSubtle: '#EDEFEF',
    primary: '#059669', // Clean Emerald
    primaryText: '#FFFFFF',
    primaryLight: 'rgba(5, 150, 105, 0.12)',
    accent: '#0284C7',
    text: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    userBubble: '#059669',
    userBubbleBorder: '#047857',
    userBubbleText: '#FFFFFF',
    botBubble: '#FFFFFF',
    botBubbleBorder: '#E2E8F0',
    botBubbleText: '#1E293B',
    codeBackground: '#0F172A',
    codeHeader: '#1E293B',
    codeBorder: '#334155',
    inputBackground: '#FFFFFF',
    danger: '#E11D48',
    success: '#059669',
    warning: '#D97706',
    chipBackground: '#F1F5F9',
    sidebarBackground: '#F1F5F9',
    sidebarItemActive: '#E2E8F0',
  },
};
