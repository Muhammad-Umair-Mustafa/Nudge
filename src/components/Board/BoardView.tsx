import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCenter,
} from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from '@phosphor-icons/react';
import { useBoardStore } from '../../store/boardStore';
import { useCardStore } from '../../store/cardStore';
import { Column } from '../Column/Column';
import { CreateColumnModal } from '../Column/CreateColumnModal';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';
import type { Card, Column as ColumnType } from '../../types';

interface BoardViewProps {
  searchQuery?: string;
  filterLabelId?: string | null;
}

export function BoardView({ searchQuery = '', filterLabelId }: BoardViewProps) {
  const {
    boards, columns, activeBoardId,
    createColumn, deleteColumn, moveCard, reorderCardsInColumn,
  } = useBoardStore();
  const { cards, updateCard } = useCardStore();

  const [showCreateColumn, setShowCreateColumn] = useState(false);
  const [deleteColTarget, setDeleteColTarget] = useState<ColumnType | null>(null);
  const [moveCardsTo, setMoveCardsTo] = useState('');
  const [deleteAllCards, setDeleteAllCards] = useState(false);
  const [activeCard, setActiveCard] = useState<Card | null>(null);

  const activeBoard = boards.find((b) => b.id === activeBoardId);
  const boardColumns = activeBoard
    ? activeBoard.columnOrder
        .map((id) => columns.find((c) => c.id === id))
        .filter((c): c is ColumnType => !!c)
    : [];

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    const card = cards.find((c) => c.id === active.id);
    if (card) setActiveCard(card);
  };

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    setActiveCard(null);
    if (!over || active.id === over.id) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'card') {
      const sourceCard = cards.find((c) => c.id === active.id);
      if (!sourceCard) return;

      const destColId =
        overData?.type === 'column'
          ? (over.id as string)
          : overData?.card?.columnId ?? (over.id as string);

      const destCol = columns.find((c) => c.id === destColId);
      if (!destCol) return;

      if (sourceCard.columnId === destColId) {
        const col = columns.find((c) => c.id === destColId);
        if (!col) return;
        const oldIndex = col.cardOrder.indexOf(active.id as string);
        const newIndex = col.cardOrder.indexOf(over.id as string);
        if (oldIndex === -1 || newIndex === -1) return;
        const newOrder = [...col.cardOrder];
        newOrder.splice(oldIndex, 1);
        newOrder.splice(newIndex, 0, active.id as string);
        await reorderCardsInColumn(destColId, newOrder);
      } else {
        const destCardOrder = destCol.cardOrder;
        const overIndex = destCardOrder.indexOf(over.id as string);
        const insertAt = overIndex === -1 ? destCardOrder.length : overIndex;
        await moveCard(active.id as string, sourceCard.columnId, destColId, insertAt);
        await updateCard(active.id as string, { columnId: destColId });
      }
    }
  };

  const handleDeleteColumn = async () => {
    if (!deleteColTarget) return;
    const { cards: allCards, deleteCard } = useCardStore.getState();
    const colCards = allCards.filter((c) => c.columnId === deleteColTarget.id && !c.archived);

    if (deleteAllCards) {
      for (const card of colCards) {
        if (card.alarmId) chrome.alarms.clear(card.alarmId);
        await deleteCard(card.id);
      }
      await deleteColumn(deleteColTarget.id);
    } else if (moveCardsTo) {
      await deleteColumn(deleteColTarget.id, moveCardsTo);
      for (const card of colCards) {
        await updateCard(card.id, { columnId: moveCardsTo });
      }
    } else {
      await deleteColumn(deleteColTarget.id);
    }
    setDeleteColTarget(null);
    setMoveCardsTo('');
    setDeleteAllCards(false);
  };

  if (!activeBoard) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400 text-sm">No board selected</p>
      </div>
    );
  }

  const deleteColCards = deleteColTarget
    ? cards.filter((c) => c.columnId === deleteColTarget.id && !c.archived)
    : [];

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Full-height board canvas with horizontal scroll */}
        <div className="flex h-full gap-0 overflow-x-auto">
          <SortableContext
            items={boardColumns.map((c) => c.id)}
            strategy={horizontalListSortingStrategy}
          >
            <AnimatePresence initial={false}>
              {boardColumns.map((col, idx) => (
                <motion.div
                  key={col.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 40, delay: idx * 0.03 }}
                  className="flex-1 min-w-[260px] max-w-md flex flex-col border-r border-slate-100 dark:border-slate-800 last:border-r-0"
                >
                  <Column
                    column={col}
                    searchQuery={searchQuery}
                    filterLabelId={filterLabelId}
                    onDeleteColumn={setDeleteColTarget}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </SortableContext>

          {/* Add column */}
          <div className="flex-shrink-0 w-64 flex items-start pt-4 px-4">
            <motion.button
              onClick={() => setShowCreateColumn(true)}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              id="add-column-btn"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-400 hover:text-violet-500 hover:border-violet-300 dark:hover:border-violet-600 transition-all duration-200 text-sm font-medium"
            >
              <Plus size={15} weight="bold" /> Add Column
            </motion.button>
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
          {activeCard && (
            <div className="rotate-1 scale-105 opacity-95 bg-white dark:bg-slate-800 border border-violet-200 dark:border-violet-700 rounded-xl p-3.5 shadow-xl shadow-slate-300/40 dark:shadow-slate-900/50">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100 line-clamp-2">
                {activeCard.title}
              </p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <CreateColumnModal
        open={showCreateColumn}
        onClose={() => setShowCreateColumn(false)}
        onCreate={(name, color) => {
          if (activeBoardId) createColumn(activeBoardId, name, color);
        }}
      />

      {/* Delete Column Confirm */}
      <Modal
        open={!!deleteColTarget}
        onClose={() => { setDeleteColTarget(null); setMoveCardsTo(''); setDeleteAllCards(false); }}
        title="Delete Column"
        size="sm"
      >
        <div className="px-5 py-4 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete <strong className="text-slate-900 dark:text-slate-100">{deleteColTarget?.name}</strong>?
            {deleteColCards.length > 0 && (
              <span> It has <strong>{deleteColCards.length}</strong> card(s).</span>
            )}
          </p>
          {deleteColCards.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">What to do with cards?</p>
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                <input type="radio" name="deleteAction" checked={deleteAllCards} onChange={() => { setDeleteAllCards(true); setMoveCardsTo(''); }} className="accent-red-400" />
                Delete all cards
              </label>
              <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                <input type="radio" name="deleteAction" checked={!deleteAllCards} onChange={() => setDeleteAllCards(false)} className="accent-violet-500 mt-0.5" />
                Move to:
              </label>
              {!deleteAllCards && (
                <select
                  value={moveCardsTo}
                  onChange={(e) => setMoveCardsTo(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none cursor-pointer ml-5"
                >
                  <option value="">Select column…</option>
                  {boardColumns.filter((c) => c.id !== deleteColTarget?.id).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => { setDeleteColTarget(null); setMoveCardsTo(''); setDeleteAllCards(false); }}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteColumn} disabled={deleteColCards.length > 0 && !deleteAllCards && !moveCardsTo}>
            Delete Column
          </Button>
        </div>
      </Modal>
    </>
  );
}
