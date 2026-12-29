import { useEffect, useLayoutEffect, useRef } from 'react';

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Moves one style from its old value to the new one, starting from what is drawn now.
// A CSS transition would be dropped when a ranked list puts the row in another place.
// Returns the ref for the element, which sets the same style itself.
export default function useTravel(property, value, { duration, delay = 0 }) {
  const element = useRef(null);
  const last = useRef(value);
  const travel = useRef(null);

  useBeforePaint(() => {
    if (last.current === value) return;
    const underWay = travel.current && travel.current.playState !== 'finished';
    const from = underWay ? getComputedStyle(element.current)[property] : last.current;
    last.current = value;
    travel.current?.cancel();
    travel.current = null;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    travel.current = element.current.animate(
      [{ [property]: from }, { [property]: value }],
      { duration, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
    );
  }, [value]);

  return element;
}
