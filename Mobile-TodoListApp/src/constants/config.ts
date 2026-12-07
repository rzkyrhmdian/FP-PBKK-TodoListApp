import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ENV_API_URL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

// Prioritaskan EXPO_PUBLIC_API_URL, fallback ke host standar sesuai platform
const DEFAULT_HOST =
  ENV_API_URL ||
  (Platform.OS === 'android'
    ? 'http://10.0.2.2:3000'
    : 'http://localhost:3000');

const API_STORAGE_KEY = '@todoflow_custom_api_url';

let currentApiUrl = DEFAULT_HOST;

export const getApiUrl = async (): Promise<string> => {
  try {
    const saved = await AsyncStorage.getItem(API_STORAGE_KEY);
    if (saved) {
      currentApiUrl = saved.replace(/\/+$/, '');
      return currentApiUrl;
    }
  } catch {
    // fallback ke DEFAULT_HOST
  }
  currentApiUrl = DEFAULT_HOST;
  return DEFAULT_HOST;
};

export const setCustomApiUrl = async (url: string): Promise<void> => {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  currentApiUrl = cleanUrl;
  await AsyncStorage.setItem(API_STORAGE_KEY, cleanUrl);
};

export const getCachedApiUrl = (): string => currentApiUrl;

export const getAssetUrl = (assetPath?: string | null): string | null => {
  if (!assetPath) return null;
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  const normalized = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${getCachedApiUrl()}/${normalized}`;
};
