import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sun, Moon, Desktop, Bell, Archive,
  Export, Keyboard, Trash, ArrowCounterClockwise
} from '@phosphor-icons/react';
import { useSettingsStore } from '../../store/settingsStore';
import { useCardStore } from '../../store/cardStore';
import { useBoardStore } from '../../store/boardStore';
import { useTheme } from '../../hooks/useTheme';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';

const SHORTCUTS = [
  { keys: 'Ctrl+K', desc: 'Open command palette' },
  { keys: 'Ctrl+F', desc: 'Focus search' },
  { keys: 'N', desc: 'New card (when not in input)' },
  { keys: 'Esc', desc: 'Close modal / palette' },
];

export function SettingsPanel() {
  const { settings, updateSettings, labels } = useSettingsStore();
  const { cards, restoreCard } = useCardStore();
  const { columns, activeBoardId } = useBoardStore();
  const { theme, setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<'general' | 'labels' | 'archive' | 'shortcuts'>('general');
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);
  const [restoreColId, setRestoreColId] = useState('');

  const archivedCards = cards.filter((c) => c.archived);
  const boardColumns = columns.filter((c) => c.boardId === activeBoardId);

  const handleExport = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      boards: useBoardStore.getState().boards,
      columns: useBoardStore.getState().columns,
      cards,
      labels,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nudge-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreCard = async () => {
    if (!restoreTarget || !restoreColId) return;
    await restoreCard(restoreTarget, restoreColId);
    const { addCardToColumn } = useBoardStore.getState();
    await addCardToColumn(restoreColId, restoreTarget);
    setRestoreTarget(null);
    setRestoreColId('');
  };

  const TABS = [
    { id: 'general', label: 'General' },
    { id: 'labels', label: 'Labels' },
    { id: 'archive', label: `Archive (${archivedCards.length})` },
    { id: 'shortcuts', label: 'Shortcuts' },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900">
      {/* Tab bar */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 gap-1 flex-shrink-0 bg-white dark:bg-slate-900">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-3.5 text-xs font-semibold transition-colors relative ${
              activeTab === tab.id
                ? 'text-violet-600 dark:text-violet-400'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <motion.div
                layoutId="settings-tab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500 rounded-t-full"
              />
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* ── General Tab ── */}
        {activeTab === 'general' && (
          <>
            {/* Theme */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Theme</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'dark' as const, label: 'Dark', icon: <Moon size={16} /> },
                  { id: 'light' as const, label: 'Light', icon: <Sun size={16} /> },
                  { id: 'system' as const, label: 'System', icon: <Desktop size={16} /> },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setTheme(opt.id)}
                    aria-pressed={theme === opt.id}
                    className={`flex flex-col items-center gap-2 py-4 px-2 rounded-xl border transition-all text-xs font-medium ${
                      theme === opt.id
                        ? 'border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:border-violet-600 dark:text-violet-300 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notifications */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Notifications</p>
              <div className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-500 flex items-center justify-center">
                    <Bell size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Desktop Notifications</p>
                    <p className="text-xs text-slate-500">Required for reminders to work</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    const perm = await Notification.requestPermission();
                    await updateSettings({ notificationsEnabled: perm === 'granted' });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    settings.notificationsEnabled
                      ? 'bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {settings.notificationsEnabled ? 'Enabled ✓' : 'Enable'}
                </button>
              </div>
            </div>

            {/* Export */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Data</p>
              <button
                onClick={handleExport}
                className="w-full flex items-center gap-2.5 px-4 py-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:border-violet-300 dark:hover:border-violet-600 hover:text-violet-600 dark:hover:text-violet-400 transition-all shadow-sm"
              >
                <Export size={16} /> Export all data as JSON
              </button>
            </div>
          </>
        )}

        {/* ── Labels Tab ── */}
        {activeTab === 'labels' && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">All Labels</p>
            <div className="space-y-2">
              {labels.map((label) => (
                <div
                  key={label.id}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: label.color }}
                  />
                  <span className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {label.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded">
                    {label.isDefault ? 'built-in' : 'custom'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Archive Tab ── */}
        {activeTab === 'archive' && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">
              Archived Cards
            </p>
            {archivedCards.length === 0 ? (
              <div className="text-center py-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-xl">
                <Archive size={32} className="text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-500">No archived cards</p>
              </div>
            ) : (
              <div className="space-y-2">
                {archivedCards.map((card) => (
                  <div
                    key={card.id}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{card.title}</p>
                    </div>
                    <button
                      onClick={() => { setRestoreTarget(card.id); setRestoreColId(boardColumns[0]?.id ?? ''); }}
                      aria-label="Restore card"
                      className="flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-500 transition-colors flex-shrink-0 bg-violet-50 dark:bg-violet-900/20 px-2 py-1 rounded"
                    >
                      <ArrowCounterClockwise size={13} weight="bold" /> Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Shortcuts Tab ── */}
        {activeTab === 'shortcuts' && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Keyboard Shortcuts</p>
            <div className="space-y-2">
              {SHORTCUTS.map((s) => (
                <div
                  key={s.keys}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm"
                >
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{s.desc}</span>
                  <kbd className="text-xs font-mono font-bold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 px-2.5 py-1 rounded-lg">
                    {s.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Restore card modal */}
      <Modal
        open={!!restoreTarget}
        onClose={() => setRestoreTarget(null)}
        title="Restore Card"
        size="sm"
      >
        <div className="px-5 py-4 space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">Restore card to which column?</p>
          <select
            value={restoreColId}
            onChange={(e) => setRestoreColId(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
          >
            {boardColumns.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 justify-end bg-slate-50 dark:bg-slate-900 rounded-b-2xl">
          <Button variant="ghost" onClick={() => setRestoreTarget(null)}>Cancel</Button>
          <Button variant="primary" onClick={handleRestoreCard} disabled={!restoreColId}>
            Restore
          </Button>
        </div>
      </Modal>
    </div>
  );
}
