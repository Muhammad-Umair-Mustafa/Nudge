import { create } from 'zustand';
import type { Board, Column, BoardStoreState } from '../types';
import { generateId } from '../utils/id';
import {
  getBoards, saveBoards,
  getColumns, saveColumns,
} from '../storage/storageClient';

export const useBoardStore = create<BoardStoreState>((set, get) => ({
  boards: [],
  columns: [],
  activeBoardId: null,
  isLoading: false,

  loadAll: async () => {
    set({ isLoading: true });
    const [boards, columns] = await Promise.all([getBoards(), getColumns()]);
    set({ boards, columns, isLoading: false });
  },

  createBoard: async (name, emoji) => {
    const now = Date.now();
    const board: Board = {
      id: generateId(),
      name,
      emoji,
      columnOrder: [],
      createdAt: now,
      updatedAt: now,
    };
    // Create default columns
    const colNames = ['To Do', 'In Progress', 'Done'];
    const colColors = ['#7C5CFC', '#F59E0B', '#22C55E'];
    const newCols: Column[] = colNames.map((colName, i) => ({
      id: generateId(),
      boardId: board.id,
      name: colName,
      color: colColors[i],
      cardOrder: [],
      createdAt: now,
    }));
    board.columnOrder = newCols.map((c) => c.id);

    const boards = [...get().boards, board];
    const columns = [...get().columns, ...newCols];
    await saveBoards(boards);
    await saveColumns(columns);
    set({ boards, columns, activeBoardId: board.id });
    return board;
  },

  updateBoard: async (id, patch) => {
    const boards = get().boards.map((b) =>
      b.id === id ? { ...b, ...patch, updatedAt: Date.now() } : b
    );
    await saveBoards(boards);
    set({ boards });
  },

  deleteBoard: async (id) => {
    const state = get();
    const boards = state.boards.filter((b) => b.id !== id);
    const columns = state.columns.filter((c) => c.boardId !== id);
    await saveBoards(boards);
    await saveColumns(columns);

    let nextActive = state.activeBoardId;
    if (nextActive === id) {
      nextActive = boards[0]?.id ?? null;
      // If no boards left, caller should create one
    }
    set({ boards, columns, activeBoardId: nextActive });
  },

  setActiveBoard: (id) => {
    set({ activeBoardId: id });
  },

  createColumn: async (boardId, name, color) => {
    const col: Column = {
      id: generateId(),
      boardId,
      name,
      color,
      cardOrder: [],
      createdAt: Date.now(),
    };
    const columns = [...get().columns, col];
    const boards = get().boards.map((b) =>
      b.id === boardId
        ? { ...b, columnOrder: [...b.columnOrder, col.id], updatedAt: Date.now() }
        : b
    );
    await saveColumns(columns);
    await saveBoards(boards);
    set({ columns, boards });
    return col;
  },

  updateColumn: async (id, patch) => {
    const columns = get().columns.map((c) =>
      c.id === id ? { ...c, ...patch } : c
    );
    await saveColumns(columns);
    set({ columns });
  },

  deleteColumn: async (id, moveCardsToId) => {
    const state = get();
    const col = state.columns.find((c) => c.id === id);
    if (!col) return;

    let columns = state.columns.filter((c) => c.id !== id);

    // Move card IDs to another column if specified
    if (moveCardsToId && col.cardOrder.length > 0) {
      columns = columns.map((c) =>
        c.id === moveCardsToId
          ? { ...c, cardOrder: [...c.cardOrder, ...col.cardOrder] }
          : c
      );
    }

    const boards = state.boards.map((b) =>
      b.id === col.boardId
        ? { ...b, columnOrder: b.columnOrder.filter((cid) => cid !== id), updatedAt: Date.now() }
        : b
    );
    await saveColumns(columns);
    await saveBoards(boards);
    set({ columns, boards });
  },

  reorderColumns: async (boardId, newOrder) => {
    const boards = get().boards.map((b) =>
      b.id === boardId ? { ...b, columnOrder: newOrder, updatedAt: Date.now() } : b
    );
    await saveBoards(boards);
    set({ boards });
  },

  moveCard: async (cardId, fromColId, toColId, newIndex) => {
    const columns = get().columns.map((col) => {
      if (col.id === fromColId) {
        return { ...col, cardOrder: col.cardOrder.filter((id) => id !== cardId) };
      }
      if (col.id === toColId) {
        const order = col.cardOrder.filter((id) => id !== cardId);
        order.splice(newIndex, 0, cardId);
        return { ...col, cardOrder: order };
      }
      return col;
    });
    await saveColumns(columns);
    set({ columns });
  },

  reorderCardsInColumn: async (colId, newOrder) => {
    const columns = get().columns.map((c) =>
      c.id === colId ? { ...c, cardOrder: newOrder } : c
    );
    await saveColumns(columns);
    set({ columns });
  },

  addCardToColumn: async (colId, cardId) => {
    const columns = get().columns.map((c) =>
      c.id === colId ? { ...c, cardOrder: [cardId, ...c.cardOrder] } : c
    );
    await saveColumns(columns);
    set({ columns });
  },

  removeCardFromColumn: async (colId, cardId) => {
    const columns = get().columns.map((c) =>
      c.id === colId ? { ...c, cardOrder: c.cardOrder.filter((id) => id !== cardId) } : c
    );
    await saveColumns(columns);
    set({ columns });
  },
}));
