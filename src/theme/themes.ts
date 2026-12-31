import { ThemeId } from '../types/weather';

export interface AppTheme {
  id: ThemeId;
  isDark: boolean;
  bgGradient: [string, string, string];
  bgGradientNight: [string, string, string];
  glassBg: string;
  glassBgStrong: string;
  glassBorder: string;
  glassHighlight: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  tabBarBg: string;
  tabBarBorder: string;
  danger: string;
  warning: string;
  success: string;
  shadowColor: string;
  sunColor: string;
  moonColor: string;
  previewSwatches: [string, string, string];
}

export const THEMES: Record<ThemeId, AppTheme> = {
  glassLight: {
    id: 'glassLight',
    isDark: false,
    bgGradient: ['#74B9FF', '#A8D8FF', '#EEF6FF'],
    bgGradientNight: ['#1D2D50', '#274472', '#41729F'],
    glassBg: 'rgba(255, 255, 255, 0.56)',
    glassBgStrong: 'rgba(255, 255, 255, 0.78)',
    glassBorder: 'rgba(255, 255, 255, 0.85)',
    glassHighlight: 'rgba(255, 255, 255, 0.92)',
    textPrimary: '#0F2540',
    textSecondary: '#2C4A6E',
    textMuted: '#5B7898',
    accent: '#0077FF',
    accentSoft: 'rgba(0, 119, 255, 0.14)',
    tabBarBg: 'rgba(255, 255, 255, 0.72)',
    tabBarBorder: 'rgba(255, 255, 255, 0.9)',
    danger: '#E53935',
    warning: '#F59E0B',
    success: '#10B981',
    shadowColor: '#1E4E79',
    sunColor: '#FFB300',
    moonColor: '#DCE8FF',
    previewSwatches: ['#74B9FF', '#FFFFFF', '#0077FF'],
  },
  glassDark: {
    id: 'glassDark',
    isDark: true,
    bgGradient: ['#0F172A', '#1B2A4A', '#263D66'],
    bgGradientNight: ['#090E1C', '#141E38', '#1F2F52'],
    glassBg: 'rgba(255, 255, 255, 0.10)',
    glassBgStrong: 'rgba(255, 255, 255, 0.16)',
    glassBorder: 'rgba(255, 255, 255, 0.20)',
    glassHighlight: 'rgba(255, 255, 255, 0.30)',
    textPrimary: '#F4F8FF',
    textSecondary: '#C8D6EC',
    textMuted: '#8CA3C4',
    accent: '#56B4FF',
    accentSoft: 'rgba(86, 180, 255, 0.18)',
    tabBarBg: 'rgba(18, 28, 49, 0.76)',
    tabBarBorder: 'rgba(255, 255, 255, 0.18)',
    danger: '#FF6B6B',
    warning: '#FBBF24',
    success: '#34D399',
    shadowColor: '#000000',
    sunColor: '#FFC947',
    moonColor: '#E2ECFF',
    previewSwatches: ['#0F172A', '#263D66', '#56B4FF'],
  },
  amoled: {
    id: 'amoled',
    isDark: true,
    bgGradient: ['#000000', '#060A12', '#0D1321'],
    bgGradientNight: ['#000000', '#03050A', '#080C14'],
    glassBg: 'rgba(255, 255, 255, 0.06)',
    glassBgStrong: 'rgba(255, 255, 255, 0.11)',
    glassBorder: 'rgba(255, 255, 255, 0.13)',
    glassHighlight: 'rgba(255, 255, 255, 0.20)',
    textPrimary: '#FFFFFF',
    textSecondary: '#B8C4D6',
    textMuted: '#728096',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    tabBarBg: 'rgba(10, 14, 22, 0.90)',
    tabBarBorder: 'rgba(255, 255, 255, 0.14)',
    danger: '#F87171',
    warning: '#FBBF24',
    success: '#4ADE80',
    shadowColor: '#000000',
    sunColor: '#FFD166',
    moonColor: '#E5EDFF',
    previewSwatches: ['#000000', '#161D2C', '#38BDF8'],
  },
  aurora: {
    id: 'aurora',
    isDark: true,
    bgGradient: ['#0C2D48', '#145DA0', '#1F9E89'],
    bgGradientNight: ['#061A2E', '#0D3B5E', '#10625B'],
    glassBg: 'rgba(255, 255, 255, 0.13)',
    glassBgStrong: 'rgba(255, 255, 255, 0.20)',
    glassBorder: 'rgba(255, 255, 255, 0.26)',
    glassHighlight: 'rgba(255, 255, 255, 0.36)',
    textPrimary: '#F0FDFA',
    textSecondary: '#CCFBF1',
    textMuted: '#99DDD0',
    accent: '#5EEAD4',
    accentSoft: 'rgba(94, 234, 212, 0.18)',
    tabBarBg: 'rgba(10, 42, 64, 0.78)',
    tabBarBorder: 'rgba(255, 255, 255, 0.22)',
    danger: '#FDA4AF',
    warning: '#FDE68A',
    success: '#6EE7B7',
    shadowColor: '#031524',
    sunColor: '#FFE066',
    moonColor: '#E0F2FE',
    previewSwatches: ['#0C2D48', '#145DA0', '#5EEAD4'],
  },
};

export const THEME_ORDER: ThemeId[] = ['glassLight', 'glassDark', 'amoled', 'aurora'];
