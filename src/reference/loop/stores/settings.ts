import { create } from 'zustand';

export interface Settings {
  showLikeCounts: boolean;
  autoplayVideos: boolean;
  compactFeed: boolean;
  dataSaver: boolean;
  readReceipts: boolean;
  pushNotifications: boolean;
}

export type SettingKey = keyof Settings;

interface SettingsState extends Settings {
  toggle: (key: SettingKey) => void;
}

export const useSettings = create<SettingsState>(set => ({
  showLikeCounts: true,
  autoplayVideos: false,
  compactFeed: false,
  dataSaver: false,
  readReceipts: true,
  pushNotifications: true,
  toggle: key => set(state => ({ [key]: !state[key] })),
}));
