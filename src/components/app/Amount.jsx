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
