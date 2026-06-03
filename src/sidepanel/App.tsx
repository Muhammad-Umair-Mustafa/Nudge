import React, { useEffect, useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Gear, FunnelSimple } from '@phosphor-icons/react';

import { useBoardStore } from '../store/boardStore';
import { useCardStore } from '../store/cardStore';
import { useSettingsStore } from '../store/settingsStore';

import { useTheme } from '../hooks/useTheme';
import { useKeyboard } from '../hooks/useKeyboard';
import { useSearch } from '../hooks/useSearch';

import { BoardsPanel } from '../components/Board/BoardsPanel';
import { BoardView } from '../components/Board/BoardView';
import { SearchBar } from '../components/Search/SearchBar';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { SettingsPanel } from '../components/Settings/SettingsPanel';
import { OnboardingTour } from '../components/Onboarding/OnboardingTour';
import { Modal } from '../components/shared/Modal';
import { CreateCardModal } from '../components/Card/CreateCardModal';
import { AnimatePresence as AP, motion } from 'framer-motion';
import { useSettingsStore as useStore } from '../store/settingsStore';

// Label filter dropdown
import { LabelPill } from '../components/Labels/LabelPill';

export default function App() {
  const { loadAll, boards, activeBoardId, setActiveBoard, createBoard, columns } = useBoardStore();
  const { loadCards } = useCardStore();
  const { loadSettings, settings, labels } = useSettingsStore();

  const [ready, setReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [filterLabelId, setFilterLabelId] = useState<string | null>(null);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [showNewCard, setShowNewCard] = useState(false);

  // Apply theme
  useTheme();

  // Search results count
  const searchResults = useSearch(searchQuery);

  // Load all data on mount
  useEffect(() => {
    Promise.all([loadAll(), loadCards(), loadSettings()]).then(async () => {
      // After load, ensure an active board is set
      const { boards, activeBoardId, setActiveBoard, createBoard } = useBoardStore.getState();
      const { settings } = useSettingsStore.getState();

      if (boards.length === 0) {
        // No boards — create a default one
        await createBoard('My Tasks', '📋');
      } else if (!activeBoardId) {
        // Set to saved active board or first board
        const target = boards.find((b) => b.id === settings.activeBoardId) ?? boards[0];
        setActiveBoard(target.id);
      }

      setReady(true);
    });
  }, []);

  // Persist active board to settings
  useEffect(() => {
    if (activeBoardId) {
      useSettingsStore.getState().updateSettings({ activeBoardId });
    }
  }, [activeBoardId]);

  // Keyboard shortcuts
  useKeyboard(
    {
      'ctrl+k': () => setPaletteOpen(true),
      'ctrl+f': () => {}, // handled by SearchBar internally
      'n': () => setShowNewCard(true),
      'escape': () => {
        setPaletteOpen(false);
        setSettingsOpen(false);
        setFilterDropdownOpen(false);
      },
    },
    ready
  );

  const activeBoardColumns = columns.filter((c) => c.boardId === activeBoardId);
  const defaultColumnId = activeBoardColumns[0]?.id;

  const activeLabel = labels.find((l) => l.id === filterLabelId);

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-screen bg-bg-dark dark:bg-bg-dark bg-bg-light">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-bg-dark dark:bg-bg-dark bg-bg-light text-gray-100 dark:text-gray-100 text-gray-900 font-sans overflow-hidden select-none">
      {/* Onboarding */}
      <AnimatePresence>
        {!settings.hasCompletedOnboarding && <OnboardingTour />}
      </AnimatePresence>

      {/* ── Top Bar ── */}
      <header className="flex items-center gap-3 px-4 pt-4 pb-2 flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-auto">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
            <span className="text-white text-xs font-black">N</span>
          </div>
          <span className="text-sm font-bold text-gray-100 dark:text-gray-100 text-gray-900 tracking-tight">
            Nudge
          </span>
        </div>

        {/* Filter button */}
        <div className="relative">
          <button
            onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
            aria-label="Filter by label"
            className={`p-2 rounded-lg transition-colors ${
              filterLabelId
                ? 'bg-primary/20 text-primary'
                : 'text-gray-400 hover:text-gray-200 hover:bg-surface-raised-dark dark:hover:bg-surface-raised-dark hover:bg-gray-100'
            }`}
          >
            <FunnelSimple size={15} weight={filterLabelId ? 'fill' : 'regular'} />
          </button>

          <AnimatePresence>
            {filterDropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setFilterDropdownOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.1 }}
                  className="absolute right-0 top-full mt-1 z-20 w-48 bg-surface-dark dark:bg-surface-dark bg-white border border-border-dark dark:border-border-dark border-border-light rounded-xl shadow-modal overflow-hidden"
                >
                  <div className="py-1">
                    <button
                      onClick={() => { setFilterLabelId(null); setFilterDropdownOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                        !filterLabelId
                          ? 'text-primary bg-primary/5'
                          : 'text-gray-300 dark:text-gray-300 text-gray-700 hover:bg-surface-raised-dark dark:hover:bg-surface-raised-dark hover:bg-gray-50'
                      }`}
                    >
                      All cards
                    </button>
                    {labels.map((label) => (
                      <button
                        key={label.id}
                        onClick={() => {
                          setFilterLabelId(filterLabelId === label.id ? null : label.id);
                          setFilterDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                          filterLabelId === label.id
                            ? 'bg-primary/5'
                            : 'hover:bg-surface-raised-dark dark:hover:bg-surface-raised-dark hover:bg-gray-50'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: label.color }} />
                        <span className="text-gray-200 dark:text-gray-200 text-gray-700">{label.name}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Settings button */}
        <button
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings"
          id="settings-btn"
          className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-surface-raised-dark dark:hover:bg-surface-raised-dark hover:bg-gray-100 transition-colors"
        >
          <Gear size={15} />
        </button>
      </header>

      {/* ── Boards Sidebar Section ── */}
      <div className="px-2 pb-2 flex-shrink-0">
        <BoardsPanel />
      </div>

      {/* ── Divider ── */}
      <div className="mx-4 mb-2 border-t border-border-dark dark:border-border-dark border-border-light flex-shrink-0" />

      {/* ── Search Bar ── */}
      <div className="px-4 pb-2 flex-shrink-0">
        <SearchBar
          query={searchQuery}
          onChange={setSearchQuery}
          resultCount={searchResults !== null ? searchResults.length : undefined}
        />
      </div>

      {/* ── Active Filter Chip ── */}
      {filterLabelId && activeLabel && (
        <div className="px-4 pb-2 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500">Filtered by:</span>
            <LabelPill
              name={activeLabel.name}
              color={activeLabel.color}
              onRemove={() => setFilterLabelId(null)}
            />
          </div>
        </div>
      )}

      {/* ── Board View (main content) ── */}
      <main className="flex-1 overflow-hidden px-4 pb-2 min-h-0">
        <BoardView
          searchQuery={searchQuery}
          filterLabelId={filterLabelId}
        />
      </main>

      {/* ── Command Palette ── */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNewCard={() => setShowNewCard(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* ── Settings Side Panel ── */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Settings"
        sidePanel
      >
        <SettingsPanel />
      </Modal>

      {/* ── Quick new card modal ── */}
      {activeBoardId && (
        <CreateCardModal
          open={showNewCard}
          onClose={() => setShowNewCard(false)}
          defaultColumnId={defaultColumnId}
          boardId={activeBoardId}
        />
      )}

      {/* ── Bottom hint bar ── */}
      <div className="flex items-center justify-center gap-4 px-4 py-2 border-t border-border-dark dark:border-border-dark border-border-light flex-shrink-0">
        <button
          onClick={() => setPaletteOpen(true)}
          className="flex items-center gap-1.5 text-[10px] text-gray-600 hover:text-gray-400 transition-colors"
        >
          <kbd className="bg-surface-raised-dark dark:bg-surface-raised-dark bg-gray-100 border border-border-dark dark:border-border-dark border-border-light px-1.5 py-0.5 rounded text-[9px] font-mono">
            Ctrl+K
          </kbd>
          Command palette
        </button>
        <button
          onClick={() => setShowNewCard(true)}
          className="flex items-center gap-1.5 text-[10px] text-gray-600 hover:text-gray-400 transition-colors"
        >
          <kbd className="bg-surface-raised-dark dark:bg-surface-raised-dark bg-gray-100 border border-border-dark dark:border-border-dark border-border-light px-1.5 py-0.5 rounded text-[9px] font-mono">
            N
          </kbd>
          New card
        </button>
      </div>
    </div>
  );
}
