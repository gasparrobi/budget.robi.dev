import { useContext, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Amount, { HideContext } from './Amount';
import CategoryPicker from './CategoryPicker';
import { Button, inputClass, parseAmount } from './ui';

// Divides one transaction. The first part is always what the others leave over, so the
// parts add up at every moment.
export default function SplitEditor({ tx, categories, onSave, onClear, onClose }) {
  const hidden = useContext(HideContext);
  const [rest, setRest] = useState(tx.parts?.[0].category ?? tx.category);
  const [rows, setRows] = useState(
    tx.parts
      ? tx.parts.slice(1).map((part, key) => ({ ...part, amount: `${part.amount}`, key }))
      : [{ key: 0, category: '', amount: '' }]
  );
  const [error, setError] = useState('');

  const change = (key, value) => {
    setRows(rows.map((row) => (row.key === key ? { ...row, ...value } : row)));
    setError('');
  };
  const taken = rows.reduce((sum, row) => sum + (parseAmount(row.amount) ?? 0), 0);
  const left = Math.round((tx.amount - taken) * 100) / 100;

  const save = (event) => {
    event.preventDefault();
    const names = [rest, ...rows.map((row) => row.category)];
    if (rows.some((row) => !row.category || !parseAmount(row.amount))) {
      setError(
        'Minden részhez válassz kategóriát, és írj be egy nullánál nagyobb összeget.'
      );
    } else if (left <= 0) {
      setError('A részek összege kisebb legyen a tranzakció összegénél.');
    } else if (new Set(names).size < names.length) {
      setError('Minden rész más kategóriába kerüljön.');
    } else {
      onSave([
        { category: rest, amount: left },
        ...rows.map(({ category, amount }) => ({
          category,
          amount: parseAmount(amount),
        })),
      ]);
    }
  };

  if (hidden) {
    return (
      <div className="flex flex-wrap items-center gap-3 py-3 text-sm">
        <p>A felosztáshoz kapcsold be az összegek mutatását.</p>
        <Button onClick={onClose}>Bezárás</Button>
      </div>
    );
  }
  const line =
    'grid grid-cols-[1fr_auto] items-center gap-2 sm:grid-cols-[230px_140px_44px]';
  return (
    <form
      noValidate
      onSubmit={save}
      aria-label={`Felosztás: ${tx.partner}`}
      className="mb-3 animate-reveal rounded-[22px] bg-white/40 p-4 sm:w-max"
    >
      <p className="mb-3 text-sm text-muted">
        <Amount value={tx.amount} /> felosztása. Az első rész az, ami a többi után marad.
      </p>
      <div className="space-y-4 sm:space-y-2">
        <div className={line}>
          <div className="col-span-2 sm:col-span-1">
            <CategoryPicker
              label="Az első rész kategóriája"
              value={rest}
              categories={categories}
              onPick={(name) => {
                setRest(name);
                setError('');
              }}
            />
          </div>
          <p role="status" className="pl-5 tabular-nums">
            {left > 0 ? <Amount value={left} /> : '0 Ft'}
          </p>
        </div>
        {rows.map((row, index) => (
          <div key={row.key} className={line}>
            <div className="col-span-2 sm:col-span-1">
              <CategoryPicker
                label={`${index + 2}. rész kategóriája`}
                placeholder="Válassz kategóriát"
                value={row.category}
                categories={categories}
                onPick={(category) => change(row.key, { category })}
              />
            </div>
            <input
              inputMode="numeric"
              autoComplete="off"
              aria-label={`${index + 2}. rész összege forintban`}
              placeholder="Összeg"
              className={inputClass}
              value={row.amount}
              onChange={(event) => change(row.key, { amount: event.target.value })}
            />
            {rows.length > 1 && (
              <Button
                variant="quiet"
                className="!px-3"
                aria-label={`${index + 2}. rész elvétele`}
                onClick={() => setRows(rows.filter((item) => item.key !== row.key))}
              >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </Button>
            )}
          </div>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="submit" variant="primary">
          Felosztás mentése
        </Button>
        <Button
          onClick={() =>
            setRows([
              ...rows,
              {
                key: Math.max(...rows.map((row) => row.key)) + 1,
                category: '',
                amount: '',
              },
            ])
          }
        >
          Még egy rész
        </Button>
        {tx.parts && (
          <Button variant="quiet" onClick={onClear}>
            Felosztás törlése
          </Button>
        )}
        <Button variant="quiet" onClick={onClose}>
          Mégse
        </Button>
      </div>
    </form>
  );
}
