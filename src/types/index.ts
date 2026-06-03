// ─── Core Entities ────────────────────────────────────────────────────────────

export interface Board {
  id: string;
  name: string;
  emoji?: string;
  columnOrder: string[]; // ordered column IDs
  createdAt: number;
  updatedAt: number;
}

export interface Column {
  id: string;
  boardId: string;
  name: string;
  color?: string;       // optional top-border accent color
  cardOrder: string[];  // ordered card IDs
  createdAt: number;
}

export interface Card {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  details?: string;
  labelIds: string[];   // up to 3
  reminderAt?: number;  // unix timestamp
  alarmId?: string;     // chrome.alarms name = "card_<id>"
  archived: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Label {
  id: string;
  name: string;
  color: string;        // hex color
  isDefault: boolean;
}

export interface Settings {
  theme: 'dark' | 'light' | 'system';
  hasCompletedOnboarding: boolean;
  defaultBoardId: string;
  notificationsEnabled: boolean;
  activeBoardId: string;
  version: number;
}

// ─── UI State Types ───────────────────────────────────────────────────────────

export type ThemeMode = 'dark' | 'light' | 'system';

export interface CardTemplate {
  id: string;
  name: string;
  icon: string;
  title: string;
  details: string;
  labelIds?: string[];
}

// ─── Store Shapes ─────────────────────────────────────────────────────────────

export interface BoardStoreState {
  boards: Board[];
  columns: Column[];
  activeBoardId: string | null;
  isLoading: boolean;
  // actions
  loadAll: () => Promise<void>;
  createBoard: (name: string, emoji?: string) => Promise<Board>;
  updateBoard: (id: string, patch: Partial<Board>) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  setActiveBoard: (id: string) => void;
  createColumn: (boardId: string, name: string, color?: string) => Promise<Column>;
  updateColumn: (id: string, patch: Partial<Column>) => Promise<void>;
  deleteColumn: (id: string, moveCardsToId?: string) => Promise<void>;
  reorderColumns: (boardId: string, newOrder: string[]) => Promise<void>;
  moveCard: (cardId: string, fromColId: string, toColId: string, newIndex: number) => Promise<void>;
  reorderCardsInColumn: (colId: string, newOrder: string[]) => Promise<void>;
  addCardToColumn: (colId: string, cardId: string) => Promise<void>;
  removeCardFromColumn: (colId: string, cardId: string) => Promise<void>;
}

export interface CardStoreState {
  cards: Card[];
  isLoading: boolean;
  // actions
  loadCards: () => Promise<void>;
  createCard: (data: Omit<Card, 'id' | 'createdAt' | 'updatedAt' | 'archived'>) => Promise<Card>;
  updateCard: (id: string, patch: Partial<Card>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  archiveCard: (id: string) => Promise<void>;
  restoreCard: (id: string, columnId: string) => Promise<void>;
  getCard: (id: string) => Card | undefined;
}

export interface SettingsStoreState {
  settings: Settings;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
}
