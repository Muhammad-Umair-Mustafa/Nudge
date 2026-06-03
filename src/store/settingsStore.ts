import { create } from 'zustand';
import type { Label, SettingsStoreState } from '../types';
import { DEFAULT_LABELS } from '../utils/labels';
import { generateId } from '../utils/id';
import {
  getSettings, saveSettings,
  getLabels, saveLabels,
} from '../storage/storageClient';

interface ExtendedSettingsStore extends SettingsStoreState {
  labels: Label[];
  loadLabels: () => Promise<void>;
  createLabel: (name: string, color: string) => Promise<Label>;
  updateLabel: (id: string, patch: Partial<Label>) => Promise<void>;
  deleteLabel: (id: string) => Promise<void>;
}

export const useSettingsStore = create<ExtendedSettingsStore>((set, get) => ({
  settings: {
    theme: 'system',
    hasCompletedOnboarding: false,
    defaultBoardId: '',
    notificationsEnabled: false,
    activeBoardId: '',
    version: 1,
  },
  labels: [],
  isLoading: false,

  loadSettings: async () => {
    set({ isLoading: true });
    const [settings, savedLabels] = await Promise.all([getSettings(), getLabels()]);
    // Seed default labels if none exist
    const labels = savedLabels.length > 0 ? savedLabels : DEFAULT_LABELS;
    if (savedLabels.length === 0) {
      await saveLabels(labels);
    }
    set({ settings, labels, isLoading: false });
  },

  updateSettings: async (patch) => {
    const settings = { ...get().settings, ...patch };
    await saveSettings(settings);
    set({ settings });
  },

  loadLabels: async () => {
    const labels = await getLabels();
    set({ labels });
  },

  createLabel: async (name, color) => {
    const label: Label = { id: generateId(), name, color, isDefault: false };
    const labels = [...get().labels, label];
    await saveLabels(labels);
    set({ labels });
    return label;
  },

  updateLabel: async (id, patch) => {
    const labels = get().labels.map((l) => (l.id === id ? { ...l, ...patch } : l));
    await saveLabels(labels);
    set({ labels });
  },

  deleteLabel: async (id) => {
    const labels = get().labels.filter((l) => l.id !== id);
    await saveLabels(labels);
    set({ labels });
  },
}));
