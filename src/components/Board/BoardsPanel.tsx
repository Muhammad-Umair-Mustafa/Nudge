import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, PencilSimple, Trash, Check, X, Layout,
} from '@phosphor-icons/react';
import { useBoardStore } from '../../store/boardStore';
import { useCardStore } from '../../store/cardStore';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';

const BOARD_EMOJIS = ['📋', '🎯', '💼', '🚀', '📚', '🏠', '🎨', '💡', '⚡', '🌟'];

export function BoardsPanel() {
  const { boards, activeBoardId, setActiveBoard, createBoard, updateBoard, deleteBoard } =
    useBoardStore();
  const { cards } = useCardStore();

  const [showCreate, setShowCreate] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('📋');
  const [creating, setCreating] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const cardCount = (boardId: string) =>
    cards.filter((c) => c.boardId === boardId && !c.archived).length;

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    await createBoard(newName.trim(), newEmoji);
    setNewName('');
    setNewEmoji('📋');
    setShowCreate(false);
    setCreating(false);
  };

  const handleRenameCommit = async (id: string) => {
    if (renameVal.trim()) await updateBoard(id, { name: renameVal.trim() });
    setRenamingId(null);
  };

  const handleDelete = async (id: string) => {
    await deleteBoard(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="flex flex-col gap-0.5">
      {/* Section header */}
      <div className="flex items-center justify-between px-3 mb-1">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-500 select-none">
          Boards
        </span>
        <button
          id="new-board-btn"
          onClick={() => setShowCreate(true)}
          aria-label="Create new board"
          title="New Board"
          className="flex items-center justify-center w-5 h-5 rounded-md text-gray-500 hover:text-primary hover:bg-primary/10 transition-all duration-150"
        >
          <Plus size={13} weight="bold" />
        </button>
      </div>

      {/* Board list */}
      <div className="flex flex-col gap-0.5">
        <AnimatePresence initial={false}>
          {boards.map((board, index) => {
            const isActive = board.id === activeBoardId;
            const isRenaming = renamingId === board.id;
            const count = cardCount(board.id);

            return (
              <motion.div
                key={board.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15, delay: index * 0.03 }}
                onMouseEnter={() => setHoveredId(board.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div
                  className={`relative flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all duration-150 group ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-surface-raised-dark dark:hover:bg-surface-raised-dark hover:bg-gray-100 hover:text-gray-900 dark:hover:text-gray-100'
                  }`}
                  onClick={() => {
                    if (!isRenaming) setActiveBoard(board.id);
                  }}
                >
                  {/* Active indicator bar */}
                  {isActive && (
                    <motion.div
                      layoutId="active-board-bar"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r-full bg-primary"
                    />
                  )}

                  {/* Emoji */}
                  <span className="text-sm flex-shrink-0 w-5 text-center">{board.emoji ?? '📋'}</span>

                  {/* Name / rename input */}
                  {isRenaming ? (
                    <input
                      autoFocus
                      value={renameVal}
                      onChange={(e) => setRenameVal(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.stopPropagation();
                          handleRenameCommit(board.id);
                        }
                        if (e.key === 'Escape') setRenamingId(null);
                      }}
                      onBlur={() => handleRenameCommit(board.id)}
                      className="flex-1 min-w-0 bg-transparent border-b border-primary/50 text-xs text-gray-100 dark:text-gray-100 text-gray-900 outline-none py-0.5"
                    />
                  ) : (
                    <span className={`flex-1 min-w-0 text-xs font-medium truncate ${isActive ? 'text-primary' : ''}`}>
                      {board.name}
                    </span>
                  )}

                  {/* Card count */}
                  {!isRenaming && hoveredId !== board.id && (
                    <span className={`text-[10px] flex-shrink-0 tabular-nums ${isActive ? 'text-primary/60' : 'text-gray-500'}`}>
                      {count > 0 ? count : ''}
                    </span>
                  )}

                  {/* Action buttons on hover */}
                  {!isRenaming && hoveredId === board.id && (
                    <div
                      className="flex items-center gap-0.5 flex-shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => {
                          setRenamingId(board.id);
                          setRenameVal(board.name);
                        }}
                        aria-label="Rename board"
                        className="p-1 rounded text-gray-500 hover:text-gray-200 dark:hover:text-gray-200 hover:text-gray-700 transition-colors"
                      >
                        <PencilSimple size={11} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(board.id)}
                        aria-label="Delete board"
                        className="p-1 rounded text-gray-500 hover:text-red-400 transition-colors"
                      >
                        <Trash size={11} />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty state */}
        {boards.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-4 px-3">
            <Layout size={20} className="text-gray-600" />
            <p className="text-[10px] text-gray-500 text-center">No boards yet</p>
          </div>
        )}
      </div>

      {/* ── Create Board Modal ── */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Board" size="sm">
        <div className="px-5 py-4 space-y-4">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1.5 block">
              Board Name <span className="text-red-400">*</span>
            </label>
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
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
                  onClick={() => setNewEmoji(emoji)}
                  className={`w-9 h-9 text-lg rounded-lg transition-all ${
                    newEmoji === emoji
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
            disabled={!newName.trim()}
            icon={<Plus size={14} weight="bold" />}
          >
            Create Board
          </Button>
        </div>
      </Modal>

      {/* ── Delete Confirm Modal ── */}
      <Modal
        open={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete Board"
        size="sm"
      >
        <div className="px-5 py-4">
          <p className="text-sm text-gray-300 dark:text-gray-300 text-gray-700">
            Delete{' '}
            <strong className="text-gray-100 dark:text-gray-100 text-gray-900">
              {boards.find((b) => b.id === deleteConfirmId)?.name}
            </strong>
            ? This will permanently delete all{' '}
            <strong>{cardCount(deleteConfirmId!)}</strong> card(s).
          </p>
        </div>
        <div className="px-5 py-4 border-t border-border-dark dark:border-border-dark border-border-light flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => handleDelete(deleteConfirmId!)}>
            Delete Board
          </Button>
        </div>
      </Modal>
    </div>
  );
}
