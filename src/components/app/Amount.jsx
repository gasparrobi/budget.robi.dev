import { createContext, useContext } from 'react';
import { HIDDEN, formatFt } from '../../lib/format';

export const HideContext = createContext(false);

// Hidden amounts are left out of the page entirely, not just blurred.
export const useAmount = () => {
  const hidden = useContext(HideContext);
  return (value) => (hidden ? HIDDEN : formatFt(value));
};

export default function Amount({ value, className }) {
  const format = useAmount();
  return <span className={className}>{format(value)}</span>;
}

// For large amounts: the number stands out and "Ft" steps back.
export function BigAmount({ value, className }) {
  const format = useAmount();
  const [, number, unit] = format(value).match(/^(.*)(\s\S+)$/);
  return (
    <span className={className}>
      {number}
      <span className="text-soft">{unit}</span>
    </span>
  );
}
