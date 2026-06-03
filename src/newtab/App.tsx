import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MagnifyingGlass, FunnelSimple, Gear, Plus,
  Lightning, Trash, List, SquaresFour,
  Moon, Sun, PencilSimple, X,
} from '@phosphor-icons/react';

import { useBoardStore } from '../store/boardStore';
import { useCardStore } from '../store/cardStore';
import { useSettingsStore } from '../store/settingsStore';

import { useTheme } from '../hooks/useTheme';
import { useKeyboard } from '../hooks/useKeyboard';
import { useSearch } from '../hooks/useSearch';

import { BoardView } from '../components/Board/BoardView';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { SettingsPanel } from '../components/Settings/SettingsPanel';
import { OnboardingTour } from '../components/Onboarding/OnboardingTour';
import { Modal } from '../components/shared/Modal';
import { CreateCardModal } from '../components/Card/CreateCardModal';
import { SearchBar } from '../components/Search/SearchBar';
import { LabelPill } from '../components/Labels/LabelPill';

// Sidebar icon button
function SidebarBtn({
  icon, label, active = false, onClick, danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`
        w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-150
        ${active
          ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400'
          : danger
            ? 'text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500'
            : 'text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300'
        }
      `}
    >
      {icon}
    </button>
  );
}

export default function App() {
  const { loadAll, boards, activeBoardId, setActiveBoard, createBoard, updateBoard, deleteBoard, columns } = useBoardStore();
  const { loadCards, cards } = useCardStore();
  const { loadSettings, settings, labels } = useSettingsStore();
  const { theme, setTheme } = useTheme();

  const [ready, setReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [filterLabelId, setFilterLabelId] = useState<string | null>(null);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [showNewCard, setShowNewCard] = useState(false);

  // Board management
  const BOARD_EMOJIS = ['📋', '🎯', '💼', '🚀', '📚', '🏠', '🎨', '💡', '⚡', '🌟'];
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardEmoji, setNewBoardEmoji] = useState('📋');
  const [creatingBoard, setCreatingBoard] = useState(false);
  const [renamingBoardId, setRenamingBoardId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [boardHoverId, setBoardHoverId] = useState<string | null>(null);

  const cardCount = (boardId: string) =>
    cards.filter((c) => c.boardId === boardId && !c.archived).length;

  const handleCreateBoard = async () => {
    if (!newBoardName.trim()) return;
    setCreatingBoard(true);
    await createBoard(newBoardName.trim(), newBoardEmoji);
    setNewBoardName(''); setNewBoardEmoji('📋');
    setShowCreateBoard(false); setCreatingBoard(false);
  };

  const handleRenameCommit = async (id: string) => {
    if (renameVal.trim()) await updateBoard(id, { name: renameVal.trim() });
    setRenamingBoardId(null);
  };

  const handleDeleteBoard = async (id: string) => {
    await deleteBoard(id);
    setDeleteConfirmId(null);
  };

  const searchResults = useSearch(searchQuery);

  useEffect(() => {
    Promise.all([loadAll(), loadCards(), loadSettings()]).then(async () => {
      const { boards, activeBoardId, setActiveBoard, createBoard } = useBoardStore.getState();
      const { settings } = useSettingsStore.getState();

      if (boards.length === 0) {
        await createBoard('My Tasks', '📋');
      } else if (!activeBoardId) {
        const target = boards.find((b) => b.id === settings.activeBoardId) ?? boards[0];
        setActiveBoard(target.id);
      }
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (activeBoardId) {
      useSettingsStore.getState().updateSettings({ activeBoardId });
    }
  }, [activeBoardId]);

  useKeyboard({
    'ctrl+k': () => setPaletteOpen(true),
    'ctrl+f': () => setSearchOpen(true),
    'n': () => setShowNewCard(true),
    'escape': () => {
      setPaletteOpen(false);
      setSettingsOpen(false);
      setSearchOpen(false);
      setFilterMenuOpen(false);
    },
  }, ready);

  const activeBoard = boards.find((b) => b.id === activeBoardId);
  const activeBoardColumns = columns.filter((c) => c.boardId === activeBoardId);
  const defaultColumnId = activeBoardColumns[0]?.id;
  const activeLabel = labels.find((l) => l.id === filterLabelId);

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
          className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans select-none">
      {/* ── Onboarding ── */}
      <AnimatePresence>
        {!settings.hasCompletedOnboarding && <OnboardingTour />}
      </AnimatePresence>

      {/* ══════════════════════════════════════
          LEFT SIDEBAR — Boards
      ══════════════════════════════════════ */}
      <aside className="w-52 flex-shrink-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col py-3 z-10">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 mb-5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center shadow-sm flex-shrink-0">
            <span className="text-white font-black text-xs tracking-tighter">N</span>
          </div>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight">Nudge</span>
        </div>

        {/* Boards section */}
        <div className="flex-1 overflow-y-auto px-2">
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Boards</span>
            <button
              onClick={() => setShowCreateBoard(true)}
              title="New Board"
              aria-label="Create new board"
              className="w-5 h-5 flex items-center justify-center rounded text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-all"
            >
              <Plus size={12} weight="bold" />
            </button>
          </div>

          <div className="flex flex-col gap-0.5">
            <AnimatePresence initial={false}>
              {boards.map((board, i) => {
                const isActive = board.id === activeBoardId;
                const isRenaming = renamingBoardId === board.id;
                const count = cardCount(board.id);
                return (
                  <motion.div
                    key={board.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.13, delay: i * 0.02 }}
                    onMouseEnter={() => setBoardHoverId(board.id)}
                    onMouseLeave={() => setBoardHoverId(null)}
                  >
                    <div
                      className={`relative flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all duration-150 ${
                        isActive
                          ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                      onClick={() => { if (!isRenaming) setActiveBoard(board.id); }}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="board-active-bar"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r-full bg-violet-500"
                        />
                      )}
                      <span className="text-sm flex-shrink-0">{board.emoji ?? '📋'}</span>
                      {isRenaming ? (
                        <input
                          autoFocus
                          value={renameVal}
                          onChange={(e) => setRenameVal(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') { e.stopPropagation(); handleRenameCommit(board.id); }
                            if (e.key === 'Escape') setRenamingBoardId(null);
                          }}
                          onBlur={() => handleRenameCommit(board.id)}
                          className="flex-1 min-w-0 bg-transparent border-b border-violet-400 text-xs outline-none py-0.5"
                        />
                      ) : (
                        <span className="flex-1 min-w-0 text-xs font-medium truncate">{board.name}</span>
                      )}
                      {!isRenaming && boardHoverId === board.id ? (
                        <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => { setRenamingBoardId(board.id); setRenameVal(board.name); }}
                            className="p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                            title="Rename"
                          ><PencilSimple size={11} /></button>
                          <button
                            onClick={() => setDeleteConfirmId(board.id)}
                            className="p-0.5 rounded text-slate-400 hover:text-red-500 transition-colors"
                            title="Delete"
                          ><Trash size={11} /></button>
                        </div>
                      ) : !isRenaming && count > 0 ? (
                        <span className={`text-[10px] tabular-nums flex-shrink-0 ${isActive ? 'text-violet-400' : 'text-slate-400'}`}>{count}</span>
                      ) : null}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom nav */}
        <div className="flex flex-col gap-0.5 px-2 pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
          <button onClick={() => setShowNewCard(true)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all">
            <Plus size={15} weight="bold" /> New Card
          </button>
          <button onClick={() => setPaletteOpen(true)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all">
            <Lightning size={15} weight="fill" /> Command Palette
          </button>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all">
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button onClick={() => setSettingsOpen(true)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all">
            <Gear size={15} /> Settings
          </button>
        </div>
      </aside>

      {/* ── Create Board Modal ── */}
      {showCreateBoard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowCreateBoard(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">New Board</h2>
              <button onClick={() => setShowCreateBoard(false)} className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X size={14} />
              </button>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5 block">Board Name *</label>
                <input
                  autoFocus
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="e.g. Work, Personal, Side Project..."
                  maxLength={50}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-violet-400 transition-colors"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleCreateBoard(); }}
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5 block">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {BOARD_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => setNewBoardEmoji(emoji)}
                      className={`w-9 h-9 text-lg rounded-lg transition-all ${
                        newBoardEmoji === emoji
                          ? 'bg-violet-100 dark:bg-violet-900/40 ring-2 ring-violet-400 scale-110'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >{emoji}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 justify-end">
              <button onClick={() => setShowCreateBoard(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Cancel</button>
              <button
                onClick={handleCreateBoard}
                disabled={!newBoardName.trim() || creatingBoard}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <Plus size={14} weight="bold" /> Create Board
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirmId(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Delete Board</h2>
            </div>
            <div className="px-5 py-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Delete <strong className="text-slate-800 dark:text-slate-100">{boards.find(b => b.id === deleteConfirmId)?.name}</strong>? This will permanently delete all <strong>{cardCount(deleteConfirmId)}</strong> card(s).
              </p>
            </div>
            <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 justify-end">
              <button onClick={() => setDeleteConfirmId(null)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Cancel</button>
              <button onClick={() => handleDeleteBoard(deleteConfirmId)} className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors">Delete</button>
            </div>
          </motion.div>
        </div>
      )}


      {/* ══════════════════════════════════════
          MAIN AREA
      ══════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* ── Top Header ── */}
        <header className="h-13 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center px-6 gap-4 flex-shrink-0" style={{ height: 52 }}>
          {/* Board name */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-base font-semibold text-slate-800 dark:text-slate-100 truncate">
              {activeBoard?.emoji && <span className="mr-1.5">{activeBoard.emoji}</span>}
              {activeBoard?.name ?? 'My Tasks'}
            </span>
          </div>


          {/* Right controls */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Search */}
            <AnimatePresence>
              {searchOpen ? (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 220, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <SearchBar
                    query={searchQuery}
                    onChange={setSearchQuery}
                    resultCount={searchResults !== null ? searchResults.length : undefined}
                  />
                </motion.div>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  title="Search (Ctrl+F)"
                  aria-label="Search"
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <MagnifyingGlass size={16} />
                </button>
              )}
            </AnimatePresence>

            {/* View toggles (decorative to match reference) */}
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden ml-1">
              <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-colors">
                <List size={15} />
              </button>
              <button className="w-8 h-8 flex items-center justify-center text-violet-600 bg-violet-50 dark:bg-violet-900/20 dark:text-violet-400 transition-colors">
                <SquaresFour size={15} weight="fill" />
              </button>
            </div>

            {/* Filter */}
            <div className="relative ml-1">
              <button
                onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                aria-label="Filter by label"
                className={`flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-medium border transition-all ${
                  filterLabelId
                    ? 'bg-violet-100 dark:bg-violet-900/30 border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700'
                }`}
              >
                <FunnelSimple size={13} weight={filterLabelId ? 'fill' : 'regular'} />
                Filter
              </button>

              <AnimatePresence>
                {filterMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setFilterMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 top-full mt-1.5 z-20 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden py-1"
                    >
                      <button
                        onClick={() => { setFilterLabelId(null); setFilterMenuOpen(false); }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left ${
                          !filterLabelId ? 'text-violet-600 bg-violet-50 dark:bg-violet-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        All labels
                      </button>
                      {labels.map((label) => (
                        <button
                          key={label.id}
                          onClick={() => { setFilterLabelId(label.id); setFilterMenuOpen(false); }}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors ${
                            filterLabelId === label.id ? 'bg-slate-100 dark:bg-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: label.color }} />
                          <span className="text-slate-700 dark:text-slate-200">{label.name}</span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Settings gear */}
            <button
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ml-1"
            >
              <Gear size={16} />
            </button>
          </div>
        </header>

        {/* Active filter strip */}
        {filterLabelId && activeLabel && (
          <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-2 flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-slate-400">Filtered by</span>
            <LabelPill
              name={activeLabel.name}
              color={activeLabel.color}
              onRemove={() => setFilterLabelId(null)}
            />
          </div>
        )}

        {/* ── Board Canvas ── */}
        <main className="flex-1 overflow-hidden">
          <BoardView
            searchQuery={searchQuery}
            filterLabelId={filterLabelId}
          />
        </main>
      </div>

      {/* ── Command Palette ── */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNewCard={() => setShowNewCard(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* ── Settings Panel ── */}
      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Settings" sidePanel>
        <SettingsPanel />
      </Modal>

      {/* ── New Card Modal ── */}
      {activeBoardId && (
        <CreateCardModal
          open={showNewCard}
          onClose={() => setShowNewCard(false)}
          defaultColumnId={defaultColumnId}
          boardId={activeBoardId}
        />
      )}
    </div>
  );
}
