import clsx from 'clsx';
import useTravel from '../../hooks/useTravel';

// A bar that slides out of its track, so a change of value reads as travel.
export default function Bar({ value, color, className, rounded = 'rounded-full' }) {
  const transform = `translateX(${Math.min(Math.max(value, 0), 1) * 100 - 100}%)`;
  const bar = useTravel('transform', transform, {
    duration: 400,
    arrival: { from: 'translateX(-100%)', duration: 800 },
  });
  return (
    <span className={clsx('block overflow-hidden', rounded, className)}>
      <span
        ref={bar}
        className={clsx('block h-full', rounded)}
        style={{ transform, background: color }}
      />
    </span>
  );
}
