import {Platform} from 'react-native';
import {getLocales} from 'expo-localization';
import * as SecureStore from 'expo-secure-store';
export type Language = 'fr' | 'en' | 'es';
const key = 'protip365.interface-language';
export function getLanguage(): Language {
  try {
    const saved = Platform.OS === 'web' ? localStorage.getItem(key) : SecureStore.getItem(key);
    if (saved === 'fr' || saved === 'en' || saved === 'es') return saved;
  } catch {}
  const device = getLocales()[0]?.languageCode;
  return device === 'es' || device === 'en' ? device : 'fr';
}
export function rememberLanguage(language: Language) {
  try {
    if (Platform.OS === 'web') localStorage.setItem(key, language);
    else SecureStore.setItem(key, language);
  } catch { /* The encrypted settings remain the source of truth after unlock. */ }
}
