import { createContext, useContext, useEffect, useLayoutEffect, useRef } from 'react';

export const EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;
export const wantsStill = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The landing page lets values run to their place when they are first seen. The number is
// the wait in milliseconds. In the app it is null: nothing there plays on load.
export const ArriveContext = createContext(null);

// Calls back once, when enough of the element is on screen. Returns the clean-up.
export const whenSeen = (element, callback) => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      callback();
    },
    { threshold: 0.3 }
  );
  observer.observe(element);
  return () => observer.disconnect();
};

// Holds an element at its first keyframe and plays it once `watched` is seen.
export const arrive = (element, watched, keyframes, options) => {
  const animation = element.animate(keyframes, {
    easing: EASING,
    fill: 'backwards',
    ...options,
  });
  // Without an element to watch it plays at once.
  if (!watched) return () => animation.cancel();
  animation.pause();
  const stop = whenSeen(watched, () => animation.play());
  return () => {
    stop();
    animation.cancel();
  };
};

// Plays keyframes when the element appears: once seen on the landing page, or at once
// when `now` is set. Returns the ref for the element.
export default function useArrival(keyframes, { now = false, delay = 0, ...options }) {
  const element = useRef(null);
  const wait = useContext(ArriveContext);
  useBeforePaint(() => {
    if ((wait === null && !now) || wantsStill()) return undefined;
    const watched = now ? null : element.current.ownerSVGElement ?? element.current;
    return arrive(element.current, watched, keyframes, {
      ...options,
      delay: delay + (wait ?? 0),
    });
    // Only the first appearance counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return element;
}
