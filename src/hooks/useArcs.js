import { useContext, useReducer, useRef } from 'react';
import { ArriveContext, useBeforePaint, wantsStill, whenSeen } from './useArrival';

const ease = (t) => 1 - (1 - Math.min(t, 1)) ** 4;
const mix = (a, b, t) => a + (b - a) * t;

// Ring parts travel from the angles drawn now to their new ones. Takes and returns
// [{ name, from, to, outer }], with angles in turns. A part that was not there before
// opens from its own edge. On the landing page the whole ring first fans open; the third
// value tells that this is still going on.
export default function useArcs(goal) {
  const wait = useContext(ArriveContext);
  const svg = useRef(null);
  const waiting = useRef(wait !== null);
  const opening = useRef(wait !== null);
  const [, redraw] = useReducer((count) => count + 1, 0);
  const drawn = useRef(null);
  if (!drawn.current) {
    drawn.current = waiting.current
      ? goal.map((arc) => ({ ...arc, from: goal[0].from, to: goal[0].from }))
      : goal;
  }
  const startOf = (arc) =>
    drawn.current.find((item) => item.name === arc.name) ?? { ...arc, to: arc.from };
  const key = JSON.stringify(goal);

  useBeforePaint(() => {
    if (JSON.stringify(drawn.current) === key) return undefined;
    const show = (arcs) => {
      drawn.current = arcs;
      redraw();
    };
    if (wantsStill()) {
      waiting.current = false;
      opening.current = false;
      show(goal);
      return undefined;
    }
    let frame;
    const run = (duration, delay) => {
      const starts = goal.map(startOf);
      let begin;
      const step = (time) => {
        begin ??= time + delay;
        const t = ease(Math.max(time - begin, 0) / duration);
        if (t === 1) opening.current = false;
        show(
          t === 1
            ? goal
            : goal.map((arc, index) => ({
                name: arc.name,
                from: mix(starts[index].from, arc.from, t),
                to: mix(starts[index].to, arc.to, t),
                outer: mix(starts[index].outer, arc.outer, t),
              }))
        );
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    let stop;
    if (waiting.current) {
      stop = whenSeen(svg.current, () => {
        waiting.current = false;
        run(900, wait);
      });
    } else {
      run(500, 0);
    }
    return () => {
      stop?.();
      cancelAnimationFrame(frame);
    };
    // `key` stands for `goal`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [svg, goal.map(startOf), opening.current];
}
