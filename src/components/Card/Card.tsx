import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { Bell } from '@phosphor-icons/react';
import type { Card } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { LabelPill } from '../Labels/LabelPill';
import { timeAgo, formatReminderLabel } from '../../utils/date';

interface CardProps {
  card: Card;
  onClick: () => void;
  searchQuery?: string;
  isFiltered?: boolean;
}

function highlight(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-yellow-200 dark:bg-yellow-800/60 text-inherit rounded-sm px-0.5">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function CardItem({ card, onClick, searchQuery = '', isFiltered }: CardProps) {
  const { labels } = useSettingsStore();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const cardLabels = labels.filter((l) => card.labelIds.includes(l.id));
  const hasReminder = card.reminderAt != null;
  const isOverdue = hasReminder && card.reminderAt! < Date.now();

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="rounded-xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 h-20 border-dashed"
      />
    );
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: isFiltered ? 0.25 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -4 }}
      whileHover={{ y: -1, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
      className={`
        group relative rounded-xl cursor-pointer select-none
        bg-white dark:bg-slate-800
        border border-slate-100 dark:border-slate-700/60
        shadow-sm hover:border-slate-200 dark:hover:border-slate-600
        transition-colors duration-100
        ${isFiltered ? 'pointer-events-none' : ''}
      `}
    >
      <div className="p-3.5">
        {/* Labels row */}
        {cardLabels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {cardLabels.map((label) => (
              <LabelPill key={label.id} name={label.name} color={label.color} size="xs" />
            ))}
          </div>
        )}

        {/* Title */}
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug line-clamp-2">
          {highlight(card.title, searchQuery)}
        </p>

        {/* Details preview */}
        {card.details && (
          <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-1 mt-1">
            {card.details.replace(/\*\*/g, '').replace(/- \[ \]/g, '').trim()}
          </p>
        )}

        {/* Footer */}
        {(hasReminder || true) && (
          <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-50 dark:border-slate-700/50">
            <span className="text-[10px] text-slate-300 dark:text-slate-600">
              {timeAgo(card.createdAt)}
            </span>
            {hasReminder && (
              <span
                className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                  isOverdue
                    ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
                    : 'text-amber-500 bg-amber-50 dark:bg-amber-900/20'
                }`}
              >
                <Bell size={9} weight="fill" />
                {isOverdue ? 'Overdue' : formatReminderLabel(card.reminderAt!)}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
