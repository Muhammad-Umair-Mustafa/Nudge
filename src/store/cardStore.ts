import { create } from 'zustand';
import type { Card, CardStoreState } from '../types';
import { generateId } from '../utils/id';
import { getCards, saveCards } from '../storage/storageClient';

export const useCardStore = create<CardStoreState>((set, get) => ({
  cards: [],
  isLoading: false,

  loadCards: async () => {
    set({ isLoading: true });
    const cards = await getCards();
    set({ cards, isLoading: false });
  },

  createCard: async (data) => {
    const now = Date.now();
    const card: Card = {
      ...data,
      id: generateId(),
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    const cards = [...get().cards, card];
    await saveCards(cards);
    set({ cards });
    return card;
  },

  updateCard: async (id, patch) => {
    const cards = get().cards.map((c) =>
      c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c
    );
    await saveCards(cards);
    set({ cards });
  },

  deleteCard: async (id) => {
    const cards = get().cards.filter((c) => c.id !== id);
    await saveCards(cards);
    set({ cards });
  },

  archiveCard: async (id) => {
    const cards = get().cards.map((c) =>
      c.id === id ? { ...c, archived: true, updatedAt: Date.now() } : c
    );
    await saveCards(cards);
    set({ cards });
  },

  restoreCard: async (id, columnId) => {
    const cards = get().cards.map((c) =>
      c.id === id ? { ...c, archived: false, columnId, updatedAt: Date.now() } : c
    );
    await saveCards(cards);
    set({ cards });
  },

  getCard: (id) => get().cards.find((c) => c.id === id),
}));
