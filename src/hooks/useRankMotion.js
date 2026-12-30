import { useLayoutEffect, useRef } from 'react';
import { EASING, wantsStill } from './useArrival';

// When a ranked list changes order, each row that moved up or down gives a short nudge from
// that side. The rows are see-through, so they never cross: every one is readable in its
// new place at once. Rows are matched by data-rank. Returns the ref for the list.
export default function useRankMotion(items) {
  const list = useRef(null);
  const places = useRef(new Map());

  useLayoutEffect(() => {
    const before = places.current;
    const rows = [...(list.current?.children ?? [])];
    places.current = new Map(rows.map((row, index) => [row.dataset.rank, index]));
    if (!before.size || wantsStill()) return;
    rows.forEach((row, index) => {
      const from = before.get(row.dataset.rank);
      if (from === index) return;
      const nudge = from === undefined ? 0 : Math.sign(from - index) * 6;
      row.animate(
        [
          { transform: `translateY(${nudge}px)`, opacity: 0.5 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 200, easing: EASING }
      );
    });
  }, [items]);

  return list;
}
