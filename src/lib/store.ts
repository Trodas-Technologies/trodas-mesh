import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'system' | 'light' | 'dark'
export type SettingsSection = 'profile' | 'workspace' | 'team' | 'billing' | 'preferences'

type UiState = {
  theme: Theme
  setTheme: (t: Theme) => void
  settings: SettingsSection | null
  openSettings: (s: SettingsSection) => void
  closeSettings: () => void
  aiOpen: boolean
  setAiOpen: (open: boolean) => void
  settingsValues: Record<string, string | boolean>
  saveSettings: (vals: Record<string, string | boolean>) => void
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      theme: 'dark',
      setTheme: (theme) => set({ theme }),
      settings: null,
      openSettings: (settings) => set({ settings }),
      closeSettings: () => set({ settings: null }),
      aiOpen: false,
      setAiOpen: (aiOpen) => set({ aiOpen }),
      settingsValues: {},
      saveSettings: (vals) => set((s) => ({ settingsValues: { ...s.settingsValues, ...vals } })),
    }),
    { name: 'trodas.ui', partialize: (s) => ({ theme: s.theme, settingsValues: s.settingsValues }) },
  ),
)

export function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}
