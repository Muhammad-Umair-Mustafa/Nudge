import React, { useState, useRef } from 'react';
import { DotsThree, Plus, PencilSimple, Trash } from '@phosphor-icons/react';
import type { Column } from '../../types';
import { useBoardStore } from '../../store/boardStore';
import { motion, AnimatePresence } from 'framer-motion';

interface ColumnHeaderProps {
  column: Column;
  cardCount: number;
  onAddCard: () => void;
  onDelete: () => void;
}

export function ColumnHeader({ column, cardCount, onAddCard, onDelete }: ColumnHeaderProps) {
  const { updateColumn } = useBoardStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(column.name);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const commitRename = async () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== column.name) {
      await updateColumn(column.id, { name: trimmed });
    } else {
      setName(column.name);
    }
    setEditing(false);
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
      {/* Left: color dot + name + count */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {column.color && (
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: column.color }}
          />
        )}

        {editing ? (
          <input
            ref={inputRef}
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename();
              if (e.key === 'Escape') { setName(column.name); setEditing(false); }
            }}
            maxLength={30}
            className="bg-white dark:bg-slate-800 border border-violet-300 dark:border-violet-600 rounded px-1.5 py-0.5 text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-slate-200 outline-none w-full"
          />
        ) : (
          <button
            onDoubleClick={() => setEditing(true)}
            className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 truncate hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            {column.name}
          </button>
        )}

        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium flex-shrink-0">
          {cardCount}
        </span>
      </div>

      {/* Right: options + add */}
      <div className="flex items-center gap-0.5 flex-shrink-0">
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Column options"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <DotsThree size={16} weight="bold" />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.1 }}
                  className="absolute right-0 top-full mt-1 z-20 w-40 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl shadow-lg shadow-slate-200/50 overflow-hidden"
                >
                  <button
                    onClick={() => { setEditing(true); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <PencilSimple size={14} className="text-slate-400" /> Rename
                  </button>
                  <button
                    onClick={() => { onDelete(); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash size={14} /> Delete
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={onAddCard}
          aria-label={`Add card to ${column.name}`}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 dark:hover:text-violet-400 transition-colors"
        >
          <Plus size={15} weight="bold" />
        </button>
      </div>
    </div>
  );
}
