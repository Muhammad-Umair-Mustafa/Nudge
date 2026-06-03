import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlass, Plus, Gear, ArrowsLeftRight, Lightning
} from '@phosphor-icons/react';
import { useBoardStore } from '../../store/boardStore';
import { useCardStore } from '../../store/cardStore';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNewCard?: () => void;
  onOpenSettings?: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
  category: 'action' | 'board' | 'card';
}

export function CommandPalette({ open, onClose, onNewCard, onOpenSettings }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { boards, setActiveBoard, activeBoardId } = useBoardStore();
  const { cards } = useCardStore();

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const buildItems = useCallback((): CommandItem[] => {
    const items: CommandItem[] = [];

    // Actions
    items.push({
      id: 'new-card',
      label: 'New Card',
      description: 'Create a new task card',
      icon: <Plus size={15} />,
      shortcut: 'N',
      action: () => { onNewCard?.(); onClose(); },
      category: 'action',
    });
    items.push({
      id: 'open-settings',
      label: 'Open Settings',
      icon: <Gear size={15} />,
      action: () => { onOpenSettings?.(); onClose(); },
      category: 'action',
    });

    // Boards
    boards.forEach((b) => {
      if (b.id !== activeBoardId) {
        items.push({
          id: `board-${b.id}`,
          label: `Switch to ${b.name}`,
          description: `${b.emoji ?? '📋'} Board`,
          icon: <ArrowsLeftRight size={15} />,
          action: () => { setActiveBoard(b.id); onClose(); },
          category: 'board',
        });
      }
    });

    // Cards (search by title)
    cards
      .filter((c) => !c.archived && c.boardId === activeBoardId)
      .slice(0, 8)
      .forEach((c) => {
        items.push({
          id: `card-${c.id}`,
          label: c.title,
          description: 'Task card',
          icon: <Lightning size={15} />,
          action: () => { onClose(); },
          category: 'card',
        });
      });

    return items;
  }, [boards, cards, activeBoardId, onNewCard, onOpenSettings, onClose, setActiveBoard]);

  const allItems = buildItems();
  const filtered = query
    ? allItems.filter(
        (i) =>
          i.label.toLowerCase().includes(query.toLowerCase()) ||
          i.description?.toLowerCase().includes(query.toLowerCase())
      )
    : allItems;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      filtered[activeIndex]?.action();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const groupedItems = {
    action: filtered.filter((i) => i.category === 'action'),
    board: filtered.filter((i) => i.category === 'board'),
    card: filtered.filter((i) => i.category === 'card'),
  };

  const categoryLabels = { action: 'Actions', board: 'Boards', card: 'Cards' };

  let idx = 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-24"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-slate-900/30 dark:bg-slate-950/60 backdrop-blur-sm" />
          
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: -8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            className="relative z-10 w-full max-w-xl mx-4 bg-white dark:bg-slate-900 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.12)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] border border-slate-100 dark:border-slate-800 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <MagnifyingGlass size={20} className="text-violet-500 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search boards, cards, actions..."
                className="flex-1 bg-transparent text-base font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none"
                aria-label="Command palette search"
              />
              <kbd className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 uppercase tracking-widest">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[360px] overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-slate-500">No results for "{query}"</p>
                </div>
              ) : (
                (Object.keys(groupedItems) as Array<keyof typeof groupedItems>).map((category) => {
                  const items = groupedItems[category];
                  if (items.length === 0) return null;
                  return (
                    <div key={category} className="mb-2 last:mb-0">
                      <p className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {categoryLabels[category]}
                      </p>
                      {items.map((item) => {
                        const itemIdx = idx++;
                        const isActive = itemIdx === activeIndex;
                        return (
                          <button
                            key={item.id}
                            onClick={item.action}
                            onMouseEnter={() => setActiveIndex(itemIdx)}
                            className={`w-full flex items-center gap-3 px-5 py-3 text-left transition-colors ${
                              isActive
                                ? 'bg-violet-50 dark:bg-violet-900/20'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                          >
                            <span className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors ${
                              isActive
                                ? 'border-violet-200 bg-white text-violet-600 dark:border-violet-800 dark:bg-violet-900/50 dark:text-violet-400'
                                : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/50'
                            }`}>
                              {item.icon}
                            </span>
                            <div className="flex-1 min-w-0">
                              <span className={`block text-sm font-semibold truncate ${isActive ? 'text-violet-700 dark:text-violet-300' : 'text-slate-700 dark:text-slate-200'}`}>
                                {item.label}
                              </span>
                              {item.description && (
                                <span className={`block text-xs truncate ${isActive ? 'text-violet-500 dark:text-violet-400/80' : 'text-slate-400'}`}>
                                  {item.description}
                                </span>
                              )}
                            </div>
                            {item.shortcut && (
                              <kbd className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-widest ${
                                isActive 
                                  ? 'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/50 dark:border-violet-800 dark:text-violet-300'
                                  : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                              }`}>
                                {item.shortcut}
                              </kbd>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-4">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <kbd className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded shadow-sm">↑↓</kbd>
                Navigate
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <kbd className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded shadow-sm">↵</kbd>
                Select
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
