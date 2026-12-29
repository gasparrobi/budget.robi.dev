import { useEffect, useLayoutEffect, useRef } from 'react';

const EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';
const rowsOf = (list) => [...(list?.children ?? [])];

// When a ranked list changes order, its rows slide from where they are drawn now to the
// new place, also when the previous slide has not finished. Rows are matched by data-rank
// and need a position and a background, so that crossing rows stay readable.
// Returns the ref for the list.
export default function useRankMotion(items) {
  const list = useRef(null);
  const places = useRef(new Map());
  const slides = useRef(new Map());

  const remember = () => {
    places.current = new Map(
      rowsOf(list.current).map((row) => [row.dataset.rank, row.offsetTop])
    );
  };

  useLayoutEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rowsOf(list.current).forEach((row) => {
      const id = row.dataset.rank;
      const drawn = new DOMMatrix(getComputedStyle(row).transform).m42;
      const from = (places.current.get(id) ?? row.offsetTop) + drawn - row.offsetTop;
      slides.current.get(id)?.cancel();
      slides.current.delete(id);
      if (still) return;
      if (from) {
        // A rising row passes in front of the ones it overtakes.
        const zIndex = from > 0 ? 1 : 0;
        const slide = row.animate(
          [
            { transform: `translateY(${from}px)`, zIndex },
            { transform: 'none', zIndex },
          ],
          { duration: 400, easing: EASING }
        );
        slides.current.set(id, slide);
      } else if (places.current.size && !places.current.has(id)) {
        // A new row waits until the others have made room.
        row.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 200,
          delay: 150,
          fill: 'backwards',
        });
      }
    });
    remember();
  }, [items]);

  // A resize can move the rows without changing their order.
  useEffect(() => {
    window.addEventListener('resize', remember);
    return () => window.removeEventListener('resize', remember);
  }, []);

  return list;
}
