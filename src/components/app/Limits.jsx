import { useContext, useState } from 'react';
import { formatMonth } from '../../lib/format';
import { fullMonths, groupExpenses, limitProgress } from '../../lib/stats';
import Amount, { HideContext } from './Amount';
import Forecast from './Forecast';
import LimitLine from './LimitLine';
import {
  Button,
  ConfirmButton,
  Empty,
  Field,
  Panel,
  inputClass,
  parseAmount,
} from './ui';

export default function Limits({
  transactions,
  months,
  period,
  limits,
  forecast,
  unfinished,
  categories,
  colorOf,
  onSet,
  onRemove,
}) {
  const hidden = useContext(HideContext);
  const [editing, setEditing] = useState(null);
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const month = period === 'all' ? null : period;
  const items = month ? limitProgress(transactions, limits, month, forecast) : [];
  const free = categories.filter((name) => !(name in limits));
  const chosen = free.includes(category) ? category : free[0] ?? '';
  const full = fullMonths(transactions, months, unfinished);
  const group = groupExpenses(full.transactions, 'category').find(
    (item) => item.name === chosen
  );

  const submit = (event, name, done) => {
    event.preventDefault();
    const amount = parseAmount(new FormData(event.currentTarget).get('amount'));
    if (!amount) {
      setError(`${name}: írj be egy nullánál nagyobb összeget, például 60 000.`);
      return;
    }
    setError('');
    onSet(name, amount);
    done(event.currentTarget);
  };

  return (
    <div className="grid items-start gap-4 xl:grid-cols-3">
      <Panel
        title={month ? `Keretek, ${formatMonth(month)}` : 'Keretek'}
        className="xl:col-span-2"
      >
        {items.length ? (
          <div className="grid gap-x-10 gap-y-9 md:grid-cols-2">
            {items.map((item) => (
              <LimitLine key={item.category} item={item} color={colorOf(item.category)}>
                {editing === item.category ? (
                  <form
                    className="mt-3 flex flex-wrap gap-2"
                    noValidate
                    onSubmit={(event) =>
                      submit(event, item.category, () => setEditing(null))
                    }
                  >
                    <input
                      name="amount"
                      autoFocus
                      inputMode="numeric"
                      defaultValue={hidden ? '' : item.limit}
                      placeholder="Új összeg"
                      aria-label={`${item.category} havi kerete forintban`}
                      className={`${inputClass} !w-32`}
                    />
                    <Button type="submit" variant="primary">
                      Mentés
                    </Button>
                    <Button variant="quiet" onClick={() => setEditing(null)}>
                      Mégse
                    </Button>
                  </form>
                ) : (
                  <div className="-mx-3 mt-1 flex flex-wrap">
                    <Button
                      variant="quiet"
                      className="!px-3"
                      aria-label={`${item.category} keretének módosítása`}
                      onClick={() => setEditing(item.category)}
                    >
                      Módosítás
                    </Button>
                    <ConfirmButton
                      className="!px-3"
                      aria-label={`${item.category} keretének törlése`}
                      question="Törlöd ezt a keretet?"
                      onConfirm={() => onRemove(item.category)}
                    >
                      Törlés
                    </ConfirmButton>
                  </div>
                )}
              </LimitLine>
            ))}
          </div>
        ) : (
          <Empty>
            Még nincs kereted. Válassz egy kategóriát, és add meg, mennyit szeretnél rá
            havonta legfeljebb költeni.
          </Empty>
        )}
      </Panel>

      <div className="space-y-4">
        {forecast && forecast.month === month && <Forecast forecast={forecast} />}
        <Panel title="Új keret">
          {free.length ? (
            <form
              className="space-y-4"
              noValidate
              onSubmit={(event) => submit(event, chosen, (form) => form.reset())}
            >
              <Field label="Kategória">
                <select
                  className={inputClass}
                  value={chosen}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {free.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Havi keret (Ft)">
                <input
                  name="amount"
                  inputMode="numeric"
                  placeholder="60 000"
                  className={inputClass}
                />
              </Field>
              {group && (
                <p className="text-sm text-muted">
                  Eddigi havi átlagod: <Amount value={group.amount / full.count} />
                </p>
              )}
              <Button type="submit" variant="primary">
                Keret beállítása
              </Button>
            </form>
          ) : (
            <Empty>Minden kategóriádnak van már kerete.</Empty>
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm text-danger">
              {error}
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}
