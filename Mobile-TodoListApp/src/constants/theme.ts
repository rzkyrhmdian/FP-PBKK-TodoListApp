export interface ThemePalette {
  isDark: boolean;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryBorder: string;
  primaryText: string;
  violet: string;

  background: string;
  card: string;
  surface: string;
  inputBg: string;
  mutedBg: string;

  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderLight: string;

  // Priorities
  priorityHigh: string;
  priorityHighBg: string;
  priorityHighBorder: string;
  priorityHighText: string;
  priorityHighCardBorder: string;

  priorityMedium: string;
  priorityMediumBg: string;
  priorityMediumBorder: string;
  priorityMediumText: string;

  priorityLow: string;
  priorityLowBg: string;
  priorityLowBorder: string;
  priorityLowText: string;

  // Visibilities
  publicBg: string;
  publicText: string;
  privateBg: string;
  privateText: string;

  // Stat summary cards
  statTotalBg: string;
  statTotalBorder: string;
  statTotalText: string;
  statTotalSub: string;

  statPendingBg: string;
  statPendingBorder: string;
  statPendingText: string;
  statPendingSub: string;

  statCompletedBg: string;
  statCompletedBorder: string;
  statCompletedText: string;
  statCompletedSub: string;

  statPublicBg: string;
  statPublicBorder: string;
  statPublicText: string;
  statPublicSub: string;

  danger: string;
  dangerBg: string;
  dangerBorder: string;
  success: string;
  tabBarBg: string;
  tabActivePill: string;
  overlay: string;
}

export const LIGHT_COLORS: ThemePalette = {
  isDark: false,
  primary: '#4F46E5',
  primaryDark: '#4338CA',
  primaryLight: '#EEF2FF',
  primaryBorder: '#E0E7FF',
  primaryText: '#4F46E5',
  violet: '#7C3AED',

  background: '#F8F9FC',
  card: '#FFFFFF',
  surface: '#FFFFFF',
  inputBg: '#F8FAFC',
  mutedBg: '#F1F5F9',

  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',

  priorityHigh: '#F43F5E',
  priorityHighBg: '#FFF1F2',
  priorityHighBorder: '#FECDD3',
  priorityHighText: '#E11D48',
  priorityHighCardBorder: '#FECDD3',

  priorityMedium: '#F59E0B',
  priorityMediumBg: '#FFFBEB',
  priorityMediumBorder: '#FDE68A',
  priorityMediumText: '#B45309',

  priorityLow: '#10B981',
  priorityLowBg: '#ECFDF5',
  priorityLowBorder: '#A7F3D0',
  priorityLowText: '#047857',

  publicBg: '#F0F9FF',
  publicText: '#0284C7',
  privateBg: '#F1F5F9',
  privateText: '#64748B',

  statTotalBg: '#EEF2FF',
  statTotalBorder: '#E0E7FF',
  statTotalText: '#4F46E5',
  statTotalSub: '#4338CA',

  statPendingBg: '#FFFBEB',
  statPendingBorder: '#FEF3C7',
  statPendingText: '#D97706',
  statPendingSub: '#B45309',

  statCompletedBg: '#ECFDF5',
  statCompletedBorder: '#D1FAE5',
  statCompletedText: '#059669',
  statCompletedSub: '#047857',

  statPublicBg: '#F0F9FF',
  statPublicBorder: '#E0F2FE',
  statPublicText: '#0284C7',
  statPublicSub: '#0369A1',

  danger: '#E11D48',
  dangerBg: '#FFF1F2',
  dangerBorder: '#FECDD3',
  success: '#10B981',
  tabBarBg: '#FFFFFF',
  tabActivePill: '#EEF2FF',
  overlay: 'rgba(15, 23, 42, 0.45)',
};

export const DARK_COLORS: ThemePalette = {
  isDark: true,
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  primaryLight: 'rgba(99, 102, 241, 0.16)',
  primaryBorder: 'rgba(99, 102, 241, 0.30)',
  primaryText: '#A5B4FC',
  violet: '#8B5CF6',

  background: '#020617',
  card: '#0F172A',
  surface: '#0F172A',
  inputBg: '#1E293B',
  mutedBg: '#1E293B',

  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  border: '#1E293B',
  borderLight: '#1E293B',

  priorityHigh: '#F43F5E',
  priorityHighBg: 'rgba(244, 63, 94, 0.16)',
  priorityHighBorder: 'rgba(244, 63, 94, 0.32)',
  priorityHighText: '#FDA4AF',
  priorityHighCardBorder: 'rgba(244, 63, 94, 0.34)',

  priorityMedium: '#F59E0B',
  priorityMediumBg: 'rgba(245, 158, 11, 0.16)',
  priorityMediumBorder: 'rgba(245, 158, 11, 0.32)',
  priorityMediumText: '#FCD34D',

  priorityLow: '#10B981',
  priorityLowBg: 'rgba(16, 185, 129, 0.16)',
  priorityLowBorder: 'rgba(16, 185, 129, 0.32)',
  priorityLowText: '#6EE7B7',

  publicBg: 'rgba(14, 165, 233, 0.16)',
  publicText: '#38BDF8',
  privateBg: '#1E293B',
  privateText: '#94A3B8',

  statTotalBg: 'rgba(99, 102, 241, 0.12)',
  statTotalBorder: 'rgba(99, 102, 241, 0.24)',
  statTotalText: '#A5B4FC',
  statTotalSub: '#C7D2FE',

  statPendingBg: 'rgba(245, 158, 11, 0.12)',
  statPendingBorder: 'rgba(245, 158, 11, 0.24)',
  statPendingText: '#FCD34D',
  statPendingSub: '#FDE68A',

  statCompletedBg: 'rgba(16, 185, 129, 0.12)',
  statCompletedBorder: 'rgba(16, 185, 129, 0.24)',
  statCompletedText: '#6EE7B7',
  statCompletedSub: '#A7F3D0',

  statPublicBg: 'rgba(14, 165, 233, 0.12)',
  statPublicBorder: 'rgba(14, 165, 233, 0.24)',
  statPublicText: '#7DD3FC',
  statPublicSub: '#BAE6FD',

  danger: '#FB7185',
  dangerBg: 'rgba(244, 63, 94, 0.12)',
  dangerBorder: 'rgba(244, 63, 94, 0.30)',
  success: '#10B981',
  tabBarBg: '#020617',
  tabActivePill: 'rgba(99, 102, 241, 0.20)',
  overlay: 'rgba(2, 6, 23, 0.72)',
};

// Backward-compatible default export
export const COLORS = LIGHT_COLORS;

export const AVATAR_PALETTE = [
  '#4F46E5',
  '#E11D48',
  '#059669',
  '#D97706',
  '#0284C7',
  '#7C3AED',
];

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const SHADOWS = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
};
