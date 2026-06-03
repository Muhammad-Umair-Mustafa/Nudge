import React, { useState, useEffect, useRef } from 'react';
import { X, Trash, CalendarBlank, Tag, Archive } from '@phosphor-icons/react';
import { useCardStore } from '../../store/cardStore';
import { useBoardStore } from '../../store/boardStore';
import { LabelPicker } from '../Labels/LabelPicker';
import { toDatetimeLocal, fromDatetimeLocal } from '../../utils/date';
import { Button } from '../shared/Button';

interface CardDetailProps {
  cardId: string;
  onClose: () => void;
}

export function CardDetail({ cardId, onClose }: CardDetailProps) {
  const { cards, updateCard, deleteCard, archiveCard } = useCardStore();
  const { columns } = useBoardStore();

  const card = cards.find((c) => c.id === cardId);
  const [title, setTitle] = useState(card?.title ?? '');
  const [details, setDetails] = useState(card?.details ?? '');
  const [columnId, setColumnId] = useState(card?.columnId ?? '');
  const [labelIds, setLabelIds] = useState<string[]>(card?.labelIds ?? []);
  const [reminderStr, setReminderStr] = useState(card?.reminderAt ? toDatetimeLocal(card.reminderAt) : '');
  
  // Debounce save timer
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDetails(card.details ?? '');
      setColumnId(card.columnId);
      setLabelIds(card.labelIds);
      setReminderStr(card.reminderAt ? toDatetimeLocal(card.reminderAt) : '');
    }
  }, [cardId, card?.title]);

  if (!card) return null;

  const boardColumns = columns.filter((c) => c.boardId === card.boardId);

  const save = async (updates: Partial<typeof card>) => {
    await updateCard(card.id, updates);
  };

  const debouncedSave = (updates: Partial<typeof card>) => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => save(updates), 500);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    if (e.target.value.trim()) debouncedSave({ title: e.target.value });
  };

  const handleDetailsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDetails(e.target.value);
    debouncedSave({ details: e.target.value });
  };

  const handleColumnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setColumnId(e.target.value);
    save({ columnId: e.target.value });
  };

  const handleLabelsChange = (ids: string[]) => {
    setLabelIds(ids);
    save({ labelIds: ids });
  };

  const handleReminderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setReminderStr(val);
    const ms = fromDatetimeLocal(val);
    
    // Manage chrome alarms
    if (card.alarmId) {
      chrome.alarms.clear(card.alarmId);
    }
    
    let alarmId: string | undefined = undefined;
    if (ms) {
      alarmId = `card_${card.id}`;
      chrome.alarms.create(alarmId, { when: ms });
    }
    
    save({ reminderAt: ms, alarmId });
  };

  const handleDelete = async () => {
    if (card.alarmId) chrome.alarms.clear(card.alarmId);
    await deleteCard(card.id);
    onClose();
  };

  const handleArchive = async () => {
    if (card.alarmId) chrome.alarms.clear(card.alarmId);
    await archiveCard(card.id);
    onClose();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900">
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Title */}
        <div>
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Card title..."
            className="w-full bg-transparent text-xl font-semibold text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-b border-violet-500 pb-1 transition-colors"
          />
        </div>

        {/* Column Select */}
        <div className="flex items-center gap-4 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-500 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold uppercase">in</span>
          </div>
          <select
            value={columnId}
            onChange={handleColumnChange}
            className="flex-1 bg-transparent text-sm font-medium text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
          >
            {boardColumns.map((col) => (
              <option key={col.id} value={col.id}>{col.name}</option>
            ))}
          </select>
        </div>

        {/* Labels */}
        <div>
          <div className="flex items-center gap-2 mb-3 text-slate-500">
            <Tag size={16} />
            <h3 className="text-xs font-bold uppercase tracking-widest">Labels</h3>
          </div>
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <LabelPicker selectedIds={labelIds} onChange={handleLabelsChange} />
          </div>
        </div>

        {/* Reminder */}
        <div>
          <div className="flex items-center gap-2 mb-3 text-slate-500">
            <CalendarBlank size={16} />
            <h3 className="text-xs font-bold uppercase tracking-widest">Reminder</h3>
          </div>
          <input
            type="datetime-local"
            value={reminderStr}
            onChange={handleReminderChange}
            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 shadow-sm transition-all"
          />
        </div>

        {/* Details / Prose */}
        <div className="flex-1 flex flex-col">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Details</h3>
          <textarea
            value={details}
            onChange={handleDetailsChange}
            placeholder="Add a more detailed description..."
            className="w-full flex-1 min-h-[200px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none resize-none focus:border-violet-500 shadow-sm leading-relaxed"
          />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-3">
        <button
          onClick={handleDelete}
          className="w-10 h-10 flex items-center justify-center rounded-xl border border-red-200 dark:border-red-900/50 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          title="Delete forever"
        >
          <Trash size={18} />
        </button>
        <button
          onClick={handleArchive}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <Archive size={16} /> Archive Card
        </button>
      </div>
    </div>
  );
}
