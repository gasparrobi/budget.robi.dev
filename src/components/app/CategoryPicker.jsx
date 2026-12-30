import { useState } from 'react';
import { inputClass } from './ui';

const NEW = '__new';
const SPLIT = '__split';

// Picks a category or names a new one. Without a value it shows the placeholder.
export default function CategoryPicker({
  value,
  placeholder,
  label,
  categories,
  onPick,
  onSplit,
  className = '',
}) {
  const [naming, setNaming] = useState(false);
  if (naming) {
    // A plain field, not a form, because the picker can sit inside one.
    return (
      <input
        autoFocus
        maxLength={40}
        aria-label="Új kategória neve"
        placeholder="Új kategória, majd Enter"
        className={inputClass}
        onBlur={() => setNaming(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setNaming(false);
          if (event.key !== 'Enter') return;
          event.preventDefault();
          const name = event.currentTarget.value.trim();
          if (!name) return;
          setNaming(false);
          onPick(name);
        }}
      />
    );
  }
  return (
    <select
      aria-label={label}
      className={`${inputClass} ${className}`}
      value={value ?? ''}
      onChange={(event) => {
        const { value: picked } = event.target;
        if (picked === NEW) setNaming(true);
        else if (picked === SPLIT) onSplit();
        else onPick(picked);
      }}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {/* A deleted transaction can hold a category that nothing else uses. */}
      {value && !categories.includes(value) && <option>{value}</option>}
      {categories.map((name) => (
        <option key={name}>{name}</option>
      ))}
      <option value={NEW}>Új kategória…</option>
      {onSplit && <option value={SPLIT}>Felosztás több kategóriára…</option>}
    </select>
  );
}
