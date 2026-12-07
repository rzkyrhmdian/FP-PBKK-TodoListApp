import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Sparkles } from 'lucide-react-native';
import { DARK_COLORS, LIGHT_COLORS, ThemePalette } from '../constants/theme';

const THEME_STORAGE_KEY = '@todoflow_theme_mode';

interface ThemeContextType {
  isDark: boolean;
  colors: ThemePalette;
  toggleTheme: () => void;
  setDarkMode: (dark: boolean) => void;
  showToast: (message: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === 'dark') setIsDark(true);
      })
      .catch(() => {});
  }, []);

  const setDarkMode = (dark: boolean) => {
    setIsDark(dark);
    AsyncStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light').catch(() => {});
  };

  const toggleTheme = () => {
    setDarkMode(!isDark);
  };

  const showToast = (message: string) => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    setToastMessage(message);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    toastTimer.current = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => {
        setToastMessage(null);
      });
    }, 2600);
  };

  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  return (
    <ThemeContext.Provider
      value={{ isDark, colors, toggleTheme, setDarkMode, showToast }}
    >
      <View style={styles.root}>
        {children}

        {toastMessage && (
          <Animated.View
            pointerEvents="none"
            style={[styles.toastWrapper, { opacity: fadeAnim }]}
          >
            <View style={styles.toastPill}>
              <Sparkles size={14} color="#818CF8" style={{ marginRight: 8 }} />
              <Text style={styles.toastText} numberOfLines={2}>
                {toastMessage}
              </Text>
            </View>
          </Animated.View>
        )}
      </View>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  toastWrapper: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 44,
    left: 24,
    right: 24,
    alignItems: 'center',
    zIndex: 9999,
  },
  toastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.94)',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 16,
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    flexShrink: 1,
  },
});
