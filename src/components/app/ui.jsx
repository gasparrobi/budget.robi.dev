import clsx from 'clsx';
import { useState } from 'react';

const styles = {
  primary: 'bg-action text-white hover:bg-action-dark',
  outline: 'border border-line-strong bg-white text-ink hover:border-ink',
  quiet: 'text-action hover:bg-action/10',
  danger: 'bg-danger text-white hover:bg-danger-dark',
};

export const Button = ({ variant = 'outline', className, ...props }) => (
  <button
    type="button"
    className={clsx(
      'inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
      styles[variant],
      className
    )}
    {...props}
  />
);

// Asks once more before something is lost.
export const ConfirmButton = ({ question, onConfirm, children, ...props }) => {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button variant="quiet" {...props} onClick={() => setAsking(true)}>
        {children}
      </Button>
    );
  }
  return (
    <span
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={question}
    >
      <span className="text-sm font-semibold">{question}</span>
      <Button
        variant="danger"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        Igen
      </Button>
      <Button autoFocus onClick={() => setAsking(false)}>
        Mégse
      </Button>
    </span>
  );
};

export const Panel = ({ title, action, children, className }) => (
  <section
    className={clsx('rounded-xl border border-line bg-white p-5 sm:p-6', className)}
  >
    {title && (
      <div className="mb-5 flex min-h-[32px] flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const Field = ({ label, children }) => (
  <label className="flex flex-col gap-1.5 text-sm font-semibold">
    {label}
    {children}
  </label>
);

export const inputClass =
  'min-h-[40px] w-full rounded-lg border-line-strong bg-white text-sm font-normal text-ink placeholder:text-muted focus:border-action focus:ring-action';

// Accepts "60 000", "60000" or "60 000 Ft"; returns null when it is not a positive amount.
export const parseAmount = (text) => {
  const value = Number(String(text).replace(/ft|\s/gi, '').replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
};

export const Empty = ({ children }) => (
  <p className="max-w-prose py-4 text-sm text-muted">{children}</p>
);
