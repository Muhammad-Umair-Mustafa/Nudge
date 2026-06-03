import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { AnimatePresence } from 'framer-motion';
import type { Column as ColumnType } from '../../types';
import { useCardStore } from '../../store/cardStore';
import { CardItem } from '../Card/Card';
import { ColumnHeader } from './ColumnHeader';
import { CreateCardModal } from '../Card/CreateCardModal';
import { Modal } from '../shared/Modal';
import { CardDetail } from '../Card/CardDetail';
import { useBoardStore } from '../../store/boardStore';

interface ColumnProps {
  column: ColumnType;
  searchQuery?: string;
  filterLabelId?: string | null;
  onDeleteColumn: (col: ColumnType) => void;
}

export function Column({ column, searchQuery = '', filterLabelId, onDeleteColumn }: ColumnProps) {
  const { cards } = useCardStore();
  const { activeBoardId } = useBoardStore();
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', column },
  });

  const [showCreate, setShowCreate] = useState(false);
  const [detailCardId, setDetailCardId] = useState<string | null>(null);

  const columnCards = column.cardOrder
    .map((id) => cards.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => !!c && !c.archived);

  const visibleCards = filterLabelId
    ? columnCards.filter((c) => c.labelIds.includes(filterLabelId))
    : columnCards;

  const isCardFiltered = (cardId: string) => {
    if (!searchQuery.trim()) return false;
    const card = cards.find((c) => c.id === cardId);
    if (!card) return false;
    const q = searchQuery.toLowerCase();
    return !(card.title.toLowerCase().includes(q) || (card.details?.toLowerCase().includes(q) ?? false));
  };

  return (
    <>
      <div className={`
        flex flex-col h-full
        bg-slate-50 dark:bg-slate-950
        transition-colors duration-150
        ${isOver ? 'bg-violet-50/60 dark:bg-violet-950/20' : ''}
      `}>
        {/* Column Header */}
        <ColumnHeader
          column={column}
          cardCount={visibleCards.length}
          onAddCard={() => setShowCreate(true)}
          onDelete={() => onDeleteColumn(column)}
        />

        {/* Cards area */}
        <div
          ref={setNodeRef}
          className={`
            flex-1 overflow-y-auto px-4 pb-4 space-y-2.5
            scrollbar-thin
          `}
        >
          <SortableContext items={column.cardOrder} strategy={verticalListSortingStrategy}>
            <AnimatePresence>
              {visibleCards.map((card) => (
                <CardItem
                  key={card.id}
                  card={card}
                  onClick={() => setDetailCardId(card.id)}
                  searchQuery={searchQuery}
                  isFiltered={isCardFiltered(card.id)}
                />
              ))}
            </AnimatePresence>
          </SortableContext>

          {/* Empty state + Add Card */}
          <button
            onClick={() => setShowCreate(true)}
            className={`
              w-full py-3 text-sm transition-colors rounded-lg
              ${visibleCards.length === 0
                ? 'text-slate-400 hover:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                : 'text-slate-300 dark:text-slate-600 hover:text-slate-400 hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
              }
            `}
          >
            + Add Card
          </button>
        </div>
      </div>

      {activeBoardId && (
        <CreateCardModal
          open={showCreate}
          onClose={() => setShowCreate(false)}
          defaultColumnId={column.id}
          boardId={activeBoardId}
        />
      )}

      <Modal open={!!detailCardId} onClose={() => setDetailCardId(null)} sidePanel>
        {detailCardId && (
          <CardDetail cardId={detailCardId} onClose={() => setDetailCardId(null)} />
        )}
      </Modal>
    </>
  );
}
