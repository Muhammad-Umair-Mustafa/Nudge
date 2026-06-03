import React, { useState, useEffect, useRef } from 'react';
import { MagnifyingGlass, X } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchBarProps {
  query: string;
  onChange: (q: string) => void;
  resultCount?: number | null;
}

export function SearchBar({ query, onChange, resultCount }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div
      className={`flex items-center gap-2 px-3 h-8 rounded-lg border transition-all duration-150 w-full ${
        focused
          ? 'bg-white dark:bg-slate-900 border-violet-400 dark:border-violet-600 shadow-[0_0_0_2px_rgba(124,58,237,0.15)]'
          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
      }`}
    >
      <MagnifyingGlass
        size={14}
        className={`flex-shrink-0 transition-colors ${focused ? 'text-violet-500' : 'text-slate-400'}`}
      />
      <input
        ref={inputRef}
        id="search-input"
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search cards…"
        className="flex-1 bg-transparent text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 outline-none min-w-0"
        onKeyDown={(e) => { if (e.key === 'Escape') { onChange(''); inputRef.current?.blur(); } }}
        aria-label="Search cards"
      />
      <AnimatePresence>
        {query && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-1.5"
          >
            {resultCount !== null && resultCount !== undefined && (
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                {resultCount} result{resultCount !== 1 ? 's' : ''}
              </span>
            )}
            <button
              onClick={() => onChange('')}
              aria-label="Clear search"
              className="w-5 h-5 flex items-center justify-center rounded text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-600 transition-colors"
            >
              <X size={12} weight="bold" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
