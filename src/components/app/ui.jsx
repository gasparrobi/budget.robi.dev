import clsx from 'clsx';
import { useState } from 'react';

const styles = {
  primary: 'bg-black text-white hover:bg-ink/80',
  outline: 'bg-white/70 text-ink hover:bg-white',
  quiet: 'text-muted hover:bg-white/50 hover:text-ink',
  danger: 'bg-danger text-white hover:bg-danger-dark',
};

export const Button = ({ variant = 'outline', className, ...props }) => (
  <button
    type="button"
    className={clsx(
      'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-[15px] font-normal transition-colors disabled:cursor-not-allowed disabled:opacity-50',
      styles[variant],
      className
    )}
    {...props}
  />
);

// Asks once more before something is lost.
export const ConfirmButton = ({ question, onConfirm, children, ...props }) => {
  const [asking, setAsking] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  if (!asking) {
    return (
      <Button
        variant="quiet"
        autoFocus={cancelled}
        {...props}
        onClick={() => setAsking(true)}
      >
        {children}
      </Button>
    );
  }
  return (
    <span
      className="flex animate-reveal flex-wrap items-center gap-2"
      role="group"
      aria-label={question}
    >
      <span className="text-sm">{question}</span>
      <Button
        variant="danger"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        Igen
      </Button>
      <Button
        autoFocus
        onClick={() => {
          setAsking(false);
          setCancelled(true);
        }}
      >
        Mégse
      </Button>
    </span>
  );
};

export const Panel = ({ title, action, children, className }) => (
  <section className={clsx('glass rounded-panel p-5 sm:p-6', className)}>
    {title && (
      <div className="mb-5 flex min-h-[32px] flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-light text-muted">{title}</h2>
        {action && <div className="-my-1">{action}</div>}
      </div>
    )}
    {children}
  </section>
);

export const Field = ({ label, children }) => (
  <label className="flex flex-col gap-1.5 text-sm text-muted">
    {label}
    {children}
  </label>
);

// 16px on phones, because iOS zooms in on smaller fields.
export const inputClass =
  'min-h-[44px] w-full rounded-full border-transparent pl-5 py-1.5 bg-white/60 text-base font-normal text-ink placeholder:text-muted hover:bg-white/80 focus:border-indigo focus:bg-white focus:ring-indigo sm:text-[15px]';

// Accepts "60 000", "60000" or "60 000 Ft"; returns null when it is not a positive amount.
export const parseAmount = (text) => {
  const value = Number(String(text).replace(/ft|\s/gi, '').replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
};

export const Empty = ({ children }) => (
  <p className="max-w-prose py-4 text-sm text-muted">{children}</p>
);
