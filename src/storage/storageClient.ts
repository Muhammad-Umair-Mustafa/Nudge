import type { Board, Column, Card, Label, Settings } from '../types';

// ─── Storage Keys ─────────────────────────────────────────────────────────────
const KEYS = {
  boards: 'nudge_boards',
  columns: 'nudge_columns',
  cards: 'nudge_cards',
  labels: 'nudge_labels',
  settings: 'nudge_settings',
} as const;

// ─── Generic Helpers ──────────────────────────────────────────────────────────

function storageGet<T>(key: string): Promise<T | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get(key, (result) => {
      resolve(result[key] ?? null);
    });
  });
}

function storageSet(key: string, value: unknown): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, resolve);
  });
}

// ─── Boards ───────────────────────────────────────────────────────────────────

export async function getBoards(): Promise<Board[]> {
  return (await storageGet<Board[]>(KEYS.boards)) ?? [];
}

export async function saveBoards(boards: Board[]): Promise<void> {
  return storageSet(KEYS.boards, boards);
}

// ─── Columns ──────────────────────────────────────────────────────────────────

export async function getColumns(): Promise<Column[]> {
  return (await storageGet<Column[]>(KEYS.columns)) ?? [];
}

export async function saveColumns(columns: Column[]): Promise<void> {
  return storageSet(KEYS.columns, columns);
}

// ─── Cards ────────────────────────────────────────────────────────────────────

export async function getCards(): Promise<Card[]> {
  return (await storageGet<Card[]>(KEYS.cards)) ?? [];
}

export async function saveCards(cards: Card[]): Promise<void> {
  return storageSet(KEYS.cards, cards);
}

// ─── Labels ───────────────────────────────────────────────────────────────────

export async function getLabels(): Promise<Label[]> {
  return (await storageGet<Label[]>(KEYS.labels)) ?? [];
}

export async function saveLabels(labels: Label[]): Promise<void> {
  return storageSet(KEYS.labels, labels);
}

// ─── Settings ─────────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  hasCompletedOnboarding: false,
  defaultBoardId: '',
  notificationsEnabled: false,
  activeBoardId: '',
  version: 1,
};

export async function getSettings(): Promise<Settings> {
  const saved = await storageGet<Settings>(KEYS.settings);
  return { ...DEFAULT_SETTINGS, ...saved };
}

export async function saveSettings(settings: Settings): Promise<void> {
  return storageSet(KEYS.settings, settings);
}

// ─── Bulk Load (for store init) ───────────────────────────────────────────────

export async function loadAllData() {
  const [boards, columns, cards, labels, settings] = await Promise.all([
    getBoards(),
    getColumns(),
    getCards(),
    getLabels(),
    getSettings(),
  ]);
  return { boards, columns, cards, labels, settings };
}

// ─── Storage Usage ────────────────────────────────────────────────────────────

export async function getStorageUsageBytes(): Promise<number> {
  return new Promise((resolve) => {
    chrome.storage.local.getBytesInUse(null, resolve);
  });
}
