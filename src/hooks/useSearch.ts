import { useMemo } from 'react';
import { useCardStore } from '../store/cardStore';
import { useBoardStore } from '../store/boardStore';

export function useSearch(query: string) {
  const { cards } = useCardStore();
  const { activeBoardId } = useBoardStore();

  const results = useMemo(() => {
    if (!query.trim() || !activeBoardId) return null;
    const q = query.toLowerCase();
    return cards.filter(
      (c) =>
        !c.archived &&
        c.boardId === activeBoardId &&
        (c.title.toLowerCase().includes(q) ||
          (c.details?.toLowerCase().includes(q) ?? false))
    );
  }, [query, cards, activeBoardId]);

  return results; // null = no active search, [] = search with 0 results
}
