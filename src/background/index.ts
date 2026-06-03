import {
  getBoards, saveBoards,
  getColumns, saveColumns,
  getCards, saveCards,
  getLabels, saveLabels,
  getSettings, saveSettings,
} from '../storage/storageClient';
import { DEFAULT_LABELS } from '../utils/labels';
import { generateId } from '../utils/id';
import { runMigrations } from '../storage/migrations';
import type { Board, Column, Card } from '../types';

// ─── Install Handler ──────────────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason === 'install') {
    await setupFirstInstall();
  } else if (reason === 'update') {
    await runMigrations();
  }
});

// Open full tab when extension icon is clicked
chrome.action.onClicked.addListener(() => {
  const url = chrome.runtime.getURL('src/newtab/newtab.html');
  // Check if a Nudge tab is already open
  chrome.tabs.query({ url }, (tabs) => {
    if (tabs.length > 0 && tabs[0].id != null) {
      // Focus existing tab
      chrome.tabs.update(tabs[0].id, { active: true });
      if (tabs[0].windowId != null) {
        chrome.windows.update(tabs[0].windowId, { focused: true });
      }
    } else {
      // Open new tab
      chrome.tabs.create({ url });
    }
  });
});

async function setupFirstInstall() {
  const now = Date.now();

  // Seed default labels
  await saveLabels(DEFAULT_LABELS);

  // Create default "Getting Started" board
  const board: Board = {
    id: generateId(),
    name: 'Getting Started',
    emoji: '🚀',
    columnOrder: [],
    createdAt: now,
    updatedAt: now,
  };

  const cols: Column[] = [
    { id: generateId(), boardId: board.id, name: 'To Do', color: '#7C5CFC', cardOrder: [], createdAt: now },
    { id: generateId(), boardId: board.id, name: 'In Progress', color: '#F59E0B', cardOrder: [], createdAt: now },
    { id: generateId(), boardId: board.id, name: 'Done', color: '#22C55E', cardOrder: [], createdAt: now },
  ];
  board.columnOrder = cols.map((c) => c.id);

  const urgentLabel = DEFAULT_LABELS.find((l) => l.name === 'Urgent');
  const todayLabel  = DEFAULT_LABELS.find((l) => l.name === 'Today');
  const niceLabel   = DEFAULT_LABELS.find((l) => l.name === 'Nice to Have');

  const sampleCards: Card[] = [
    {
      id: generateId(),
      boardId: board.id,
      columnId: cols[0].id,
      title: 'Welcome to Nudge! 👋',
      details: 'This is a sample card. Click to edit details, drag to move between columns.',
      labelIds: urgentLabel ? [urgentLabel.id] : [],
      archived: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      boardId: board.id,
      columnId: cols[0].id,
      title: 'Try dragging this card',
      details: 'Drag me to "In Progress" using your mouse.',
      labelIds: todayLabel ? [todayLabel.id] : [],
      archived: false,
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
    {
      id: generateId(),
      boardId: board.id,
      columnId: cols[2].id,
      title: 'Install Nudge ✅',
      details: "Great job! You've installed Nudge.",
      labelIds: niceLabel ? [niceLabel.id] : [],
      archived: false,
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
  ];

  cols[0].cardOrder = [sampleCards[0].id, sampleCards[1].id];
  cols[2].cardOrder = [sampleCards[2].id];

  await saveBoards([board]);
  await saveColumns(cols);
  await saveCards(sampleCards);
  await saveSettings({
    theme: 'light',
    hasCompletedOnboarding: false,
    defaultBoardId: board.id,
    notificationsEnabled: false,
    activeBoardId: board.id,
    version: 1,
  });
}

// ─── Alarm Handler ────────────────────────────────────────────────────────────

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith('card_')) return;

  const cardId = alarm.name.replace('card_', '');
  const cards = await getCards();
  const card = cards.find((c) => c.id === cardId);
  if (!card || card.archived) return;

  const boards = await getBoards();
  const board = boards.find((b) => b.id === card.boardId);

  chrome.notifications.create(`reminder_${cardId}`, {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: card.title,
    message: board ? `📋 ${board.name} — Nudge Reminder` : 'Nudge Reminder',
    priority: 2,
  });
});

// ─── Notification Click ───────────────────────────────────────────────────────

chrome.notifications.onClicked.addListener((notificationId) => {
  const url = chrome.runtime.getURL('src/newtab/newtab.html');
  chrome.tabs.query({ url }, (tabs) => {
    if (tabs.length > 0 && tabs[0].id != null) {
      chrome.tabs.update(tabs[0].id, { active: true });
    } else {
      chrome.tabs.create({ url });
    }
  });
  chrome.notifications.clear(notificationId);
});
