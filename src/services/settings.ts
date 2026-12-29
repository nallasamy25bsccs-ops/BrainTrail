import { storage } from './storage';

export interface AccessibilitySettings {
  darkMode: boolean;
  colorBlindSafe: boolean;
  largeText: boolean;
  soundOn: boolean;
  parentPin: string | null;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  darkMode: false,
  colorBlindSafe: false,
  largeText: false,
  soundOn: true,
  parentPin: null,
};

export function loadSettings(): AccessibilitySettings {
  return { ...DEFAULT_SETTINGS, ...storage.get<Partial<AccessibilitySettings>>('settings', {}) };
}

export function saveSettings(next: AccessibilitySettings): void {
  storage.set('settings', next);
  applySettingsToDom(next);
}

export function applySettingsToDom(settings: AccessibilitySettings): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', settings.darkMode ? 'dark' : 'light');
  root.setAttribute('data-text-size', settings.largeText ? 'large' : 'normal');
  root.setAttribute('data-cb-safe', settings.colorBlindSafe ? 'true' : 'false');
}

export function speakText(text: string, soundOn: boolean): void {
  if (!soundOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors in unsupported browsers
  }
}
