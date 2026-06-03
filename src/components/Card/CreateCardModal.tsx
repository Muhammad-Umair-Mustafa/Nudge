import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Lightning } from '@phosphor-icons/react';
import { useCardStore } from '../../store/cardStore';
import { useBoardStore } from '../../store/boardStore';
import { LabelPicker } from '../Labels/LabelPicker';
import { CARD_TEMPLATES } from '../../utils/templates';
import { Button } from '../shared/Button';
import { Modal } from '../shared/Modal';

interface CreateCardModalProps {
  open: boolean;
  onClose: () => void;
  defaultColumnId?: string;
  boardId: string;
}

const REMINDER_PRESETS = [
  { label: 'None', ms: 0 },
  { label: '15 min', ms: 15 * 60 * 1000 },
  { label: '30 min', ms: 30 * 60 * 1000 },
  { label: '1 hour', ms: 60 * 60 * 1000 },
  { label: '2 hours', ms: 2 * 60 * 60 * 1000 },
  { label: 'Tomorrow 9am', ms: -1 },
];

export function CreateCardModal({ open, onClose, defaultColumnId, boardId }: CreateCardModalProps) {
  const { createCard } = useCardStore();
  const { columns, addCardToColumn } = useBoardStore();

  const boardColumns = columns.filter((c) => c.boardId === boardId);

  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [labelIds, setLabelIds] = useState<string[]>([]);
  const [columnId, setColumnId] = useState(defaultColumnId ?? boardColumns[0]?.id ?? '');
  const [reminderMs, setReminderMs] = useState(0);
  const [showTemplates, setShowTemplates] = useState(false);
  const [creating, setCreating] = useState(false);

  const reset = () => {
    setTitle('');
    setDetails('');
    setLabelIds([]);
    setColumnId(defaultColumnId ?? boardColumns[0]?.id ?? '');
    setReminderMs(0);
    setShowTemplates(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleCreate = async () => {
    if (!title.trim()) return;
    setCreating(true);

    let reminderAt: number | undefined;
    if (reminderMs === -1) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      reminderAt = tomorrow.getTime();
    } else if (reminderMs > 0) {
      reminderAt = Date.now() + reminderMs;
    }

    const card = await createCard({
      boardId,
      columnId,
      title: title.trim(),
      details,
      labelIds,
      reminderAt,
      alarmId: reminderAt ? `card_placeholder` : undefined,
    });

    if (reminderAt) {
      const alarmId = `card_${card.id}`;
      chrome.alarms.create(alarmId, { when: reminderAt });
      const { updateCard } = useCardStore.getState();
      await updateCard(card.id, { alarmId });
    }

    await addCardToColumn(columnId, card.id);
    setCreating(false);
    reset();
    onClose();
  };

  const applyTemplate = (templateId: string) => {
    const t = CARD_TEMPLATES.find((t) => t.id === templateId);
    if (!t) return;
    setTitle(t.title);
    setDetails(t.details);
    setShowTemplates(false);
  };

  return (
    <Modal open={open} onClose={handleClose} title="New Card" size="md">
      <div className="px-5 py-4 space-y-5">
        {showTemplates ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-1.5"
          >
            <p className="text-xs font-medium text-slate-500 mb-2">Choose a template:</p>
            {CARD_TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => applyTemplate(t.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-violet-200 dark:hover:border-violet-800 transition-all group"
              >
                <span className="text-xl bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">{t.icon}</span>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  {t.name}
                </span>
              </button>
            ))}
            <button
              onClick={() => setShowTemplates(false)}
              className="mt-2 text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors pt-2"
            >
              Cancel template selection
            </button>
          </motion.div>
        ) : (
          <>
            {/* Title */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Title <span className="text-red-400">*</span>
                </label>
                <button
                  onClick={() => setShowTemplates(true)}
                  className="flex items-center gap-1 text-[10px] text-violet-600 hover:text-violet-500 transition-colors font-semibold uppercase tracking-wider"
                >
                  <Lightning size={10} weight="fill" /> Templates
                </button>
              </div>
              <input
                autoFocus
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                maxLength={120}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-violet-500 focus:bg-white dark:focus:bg-slate-900 transition-colors shadow-sm"
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleCreate(); }}
              />
            </div>

            {/* Details */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                Details
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Optional description or notes..."
                rows={4}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none resize-none focus:border-violet-500 focus:bg-white dark:focus:bg-slate-900 transition-colors shadow-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Column */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                  Column
                </label>
                <select
                  value={columnId}
                  onChange={(e) => setColumnId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-violet-500 focus:bg-white dark:focus:bg-slate-900 transition-colors cursor-pointer shadow-sm"
                >
                  {boardColumns.map((col) => (
                    <option key={col.id} value={col.id}>{col.name}</option>
                  ))}
                </select>
              </div>

              {/* Reminder */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                  Reminder
                </label>
                <select
                  value={reminderMs}
                  onChange={(e) => setReminderMs(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-violet-500 focus:bg-white dark:focus:bg-slate-900 transition-colors cursor-pointer shadow-sm"
                >
                  {REMINDER_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.ms}>{preset.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Labels */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                Labels
              </label>
              <LabelPicker selectedIds={labelIds} onChange={setLabelIds} />
            </div>
          </>
        )}
      </div>

      {!showTemplates && (
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex gap-3 justify-end rounded-b-2xl">
          <Button variant="ghost" onClick={handleClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={handleCreate}
            loading={creating}
            disabled={!title.trim()}
            icon={<Plus size={14} weight="bold" />}
          >
            Create Card
          </Button>
        </div>
      )}
    </Modal>
  );
}
