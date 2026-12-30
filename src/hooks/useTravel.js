import { useContext, useRef } from 'react';
import { ArriveContext, EASING, arrive, useBeforePaint, wantsStill } from './useArrival';

// Moves one style from its old value to the new one, starting from what is drawn now.
// A CSS transition would be dropped when a ranked list puts the row in another place.
// `arrival` ({ from, duration, delay }) is the first run, on the landing page only.
// Returns the ref for the element, which sets the same style itself.
export default function useTravel(
  property,
  value,
  { duration, delay = 0, arrival = null }
) {
  const element = useRef(null);
  const last = useRef(value);
  const travel = useRef(null);
  const wait = useContext(ArriveContext);

  useBeforePaint(() => {
    if (wait === null || !arrival || wantsStill()) return undefined;
    // The parent is watched, because the element itself may start out of sight.
    return arrive(
      element.current,
      element.current.parentElement,
      [{ [property]: arrival.from }, { [property]: value }],
      { duration: arrival.duration, delay: wait + (arrival.delay ?? 0) }
    );
    // Only the first appearance counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useBeforePaint(() => {
    if (last.current === value) return;
    const underWay = travel.current && travel.current.playState !== 'finished';
    const from = underWay ? getComputedStyle(element.current)[property] : last.current;
    last.current = value;
    travel.current?.cancel();
    travel.current = null;
    if (wantsStill()) return;
    travel.current = element.current.animate(
      [{ [property]: from }, { [property]: value }],
      { duration, delay, easing: EASING, fill: 'backwards' }
    );
  }, [value]);

  return element;
}
