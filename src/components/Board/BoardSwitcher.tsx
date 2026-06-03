import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CaretDown, Plus, DotsThree, PencilSimple, Trash, Check
} from '@phosphor-icons/react';
import { useBoardStore } from '../../store/boardStore';
import { useCardStore } from '../../store/cardStore';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';

const BOARD_EMOJIS = ['📋', '🎯', '💼', '🚀', '📚', '🏠', '🎨', '💡', '⚡', '🌟'];

export function BoardSwitcher() {
  const { boards, activeBoardId, setActiveBoard, createBoard, updateBoard, deleteBoard } = useBoardStore();
  const { cards } = useCardStore();

  const [open, setOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showRename, setShowRename] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardEmoji, setNewBoardEmoji] = useState('📋');
  const [renameName, setRenameName] = useState('');
  const [creating, setCreating] = useState(false);

  const activeBoard = boards.find((b) => b.id === activeBoardId);

  const handleCreate = async () => {
    if (!newBoardName.trim()) return;
    setCreating(true);
    await createBoard(newBoardName.trim(), newBoardEmoji);
    setNewBoardName('');
    setNewBoardEmoji('📋');
    setShowCreate(false);
    setCreating(false);
  };

  const handleDelete = async (boardId: string) => {
    await deleteBoard(boardId);
    // If no boards left, caller (App) will create one
    setShowDeleteConfirm(null);
    setOpen(false);
  };

  const handleRename = async (boardId: string) => {
    if (renameName.trim()) {
      await updateBoard(boardId, { name: renameName.trim() });
    }
    setShowRename(null);
  };

  const boardCardCount = (boardId: string) =>
    cards.filter((c) => c.boardId === boardId && !c.archived).length;

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Switch board"
        aria-expanded={open}
        id="board-switcher"
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface-raised-dark dark:bg-surface-raised-dark bg-gray-100 border border-border-dark dark:border-border-dark border-border-light hover:border-primary/30 transition-all duration-150 group"
      >
        <span className="text-base">{activeBoard?.emoji ?? '📋'}</span>
        <span className="flex-1 text-sm font-semibold text-gray-100 dark:text-gray-100 text-gray-900 text-left truncate">
          {activeBoard?.name ?? 'My Tasks'}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-gray-400 group-hover:text-gray-300"
        >
          <CaretDown size={14} weight="bold" />
        </motion.span>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-surface-dark dark:bg-surface-dark bg-white border border-border-dark dark:border-border-dark border-border-light rounded-xl shadow-modal overflow-hidden"
            >
              <div className="max-h-64 overflow-y-auto py-1">
                {boards.map((board) => (
                  <div
                    key={board.id}
                    className={`flex items-center gap-2 px-3 py-2.5 group hover:bg-surface-raised-dark dark:hover:bg-surface-raised-dark hover:bg-gray-50 transition-colors cursor-pointer ${
                      board.id === activeBoardId ? 'bg-primary/5' : ''
                    }`}
                    onClick={() => {
                      setActiveBoard(board.id);
                      setOpen(false);
                    }}
                  >
                    <span className="text-base">{board.emoji ?? '📋'}</span>
                    {showRename === board.id ? (
                      <input
                        autoFocus
                        value={renameName}
                        onChange={(e) => setRenameName(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') { e.stopPropagation(); handleRename(board.id); }
                          if (e.key === 'Escape') setShowRename(null);
                        }}
                        className="flex-1 bg-surface-raised-dark dark:bg-surface-raised-dark border border-primary/40 rounded px-1.5 py-0.5 text-sm text-gray-100 outline-none"
                      />
                    ) : (
                      <span className="flex-1 text-sm font-medium text-gray-200 dark:text-gray-200 text-gray-800 truncate">
                        {board.name}
                      </span>
                    )}
                    <span className="text-[10px] text-gray-500 ml-auto">
                      {boardCardCount(board.id)}
                    </span>
                    {board.id === activeBoardId && <Check size={12} className="text-primary" />}
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowRename(board.id);
                          setRenameName(board.name);
                        }}
                        aria-label="Rename board"
                        className="p-1 rounded text-gray-400 hover:text-gray-200 transition-colors"
                      >
                        <PencilSimple size={12} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteConfirm(board.id);
                        }}
                        aria-label="Delete board"
                        className="p-1 rounded text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <Trash size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-border-dark dark:border-border-dark border-border-light p-2">
                <button
                  onClick={() => { setShowCreate(true); setOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-primary hover:bg-primary/10 transition-colors font-medium"
                >
                  <Plus size={14} weight="bold" /> New Board
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Create Board Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Board" size="sm">
        <div className="px-5 py-4 space-y-4">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1.5 block">
              Board Name <span className="text-red-400">*</span>
            </label>
            <input
              autoFocus
              type="text"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              placeholder="e.g. Work, Personal, Side Project..."
              maxLength={50}
              className="w-full bg-surface-raised-dark dark:bg-surface-raised-dark bg-gray-50 border border-border-dark dark:border-border-dark border-border-light rounded-lg px-3 py-2.5 text-sm text-gray-100 dark:text-gray-100 text-gray-900 placeholder-gray-500 outline-none focus:border-primary/60 transition-colors"
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1.5 block">
              Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {BOARD_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setNewBoardEmoji(emoji)}
                  className={`w-9 h-9 text-lg rounded-lg transition-all ${
                    newBoardEmoji === emoji
                      ? 'bg-primary/20 ring-2 ring-primary/40 scale-110'
                      : 'hover:bg-surface-raised-dark dark:hover:bg-surface-raised-dark hover:bg-gray-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="px-5 py-4 border-t border-border-dark dark:border-border-dark border-border-light flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
          <Button
            variant="primary"
            onClick={handleCreate}
            loading={creating}
            disabled={!newBoardName.trim()}
            icon={<Plus size={14} weight="bold" />}
          >
            Create Board
          </Button>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        title="Delete Board"
        size="sm"
      >
        <div className="px-5 py-4">
          <p className="text-sm text-gray-300 dark:text-gray-300 text-gray-700">
            Delete{' '}
            <strong className="text-gray-100 dark:text-gray-100 text-gray-900">
              {boards.find((b) => b.id === showDeleteConfirm)?.name}
            </strong>
            ? This will permanently delete all{' '}
            <strong>{boardCardCount(showDeleteConfirm!)}</strong> card(s).
          </p>
        </div>
        <div className="px-5 py-4 border-t border-border-dark dark:border-border-dark border-border-light flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setShowDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => handleDelete(showDeleteConfirm!)}>
            Delete Board
          </Button>
        </div>
      </Modal>
    </div>
  );
}
