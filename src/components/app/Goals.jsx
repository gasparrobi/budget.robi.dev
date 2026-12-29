import { useState } from 'react';
import { formatMonth, formatPercent } from '../../lib/format';
import { goalPlan } from '../../lib/stats';
import Amount from './Amount';
import Bar from './Bar';
import {
  Button,
  ConfirmButton,
  Empty,
  Field,
  Panel,
  inputClass,
  parseAmount,
} from './ui';

const planText = (goal, plan) => {
  if (!plan.left) return 'Elérted a célt.';
  if (plan.perMonth) {
    return (
      <>
        Havonta <Amount value={plan.perMonth} />
        -ot kell félretenned. Határidő: {formatMonth(goal.deadline)}.
      </>
    );
  }
  return goal.deadline
    ? `A határidő lejárt: ${formatMonth(goal.deadline)}.`
    : 'Nincs határideje.';
};

function Goal({ goal, onSave, onRemove }) {
  const [error, setError] = useState('');
  const plan = goalPlan(goal);
  const ratio = Math.min(goal.saved / goal.target, 1);

  return (
    <li className="py-6 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-lg font-bold">{goal.name}</h3>
        <p className="tabular-nums">
          <Amount value={goal.saved} className="font-semibold" />
          <span className="text-muted">
            {' / '}
            <Amount value={goal.target} /> ({formatPercent(goal.saved / goal.target)})
          </span>
        </p>
      </div>
      <div className="my-3 rounded-full bg-track" aria-hidden="true">
        <Bar value={ratio} color="#0067c8" className="h-2" />
      </div>
      <p className="text-sm text-muted">{planText(goal, plan)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <form
          noValidate
          className="flex w-full items-end gap-2 sm:w-auto sm:items-center"
          onSubmit={(event) => {
            event.preventDefault();
            const amount = parseAmount(new FormData(event.currentTarget).get('amount'));
            if (!amount) {
              setError('Írj be egy nullánál nagyobb összeget.');
              return;
            }
            setError('');
            onSave({ ...goal, saved: goal.saved + amount });
            event.currentTarget.reset();
          }}
        >
          <label className="flex flex-1 flex-col gap-1.5 text-sm font-semibold sm:flex-row sm:items-center sm:gap-3">
            Most félreteszek (Ft)
            <input
              name="amount"
              inputMode="numeric"
              placeholder="20 000"
              className={`${inputClass} sm:!w-28`}
            />
          </label>
          <Button type="submit">Hozzáadás</Button>
        </form>
        <div className="-ml-4 flex flex-wrap items-center gap-2 sm:ml-0">
          <ConfirmButton
            disabled={!goal.saved}
            question="Nullázod a félretett összeget?"
            onConfirm={() => onSave({ ...goal, saved: 0 })}
          >
            Nullázás
          </ConfirmButton>
          <ConfirmButton
            aria-label={`${goal.name} törlése`}
            question="Törlöd ezt a célt?"
            onConfirm={() => onRemove(goal.id)}
          >
            Törlés
          </ConfirmButton>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </li>
  );
}

export default function Goals({ goals, onSave, onRemove }) {
  const [error, setError] = useState('');

  const add = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get('name').trim();
    const target = parseAmount(data.get('target'));
    // Browsers without a month picker show a plain text field.
    const deadline = data.get('deadline').trim();
    if (!name || !target) {
      setError('Adj nevet a célnak, és írj be egy nullánál nagyobb célösszeget.');
      return;
    }
    if (deadline && !/^\d{4}-(0[1-9]|1[0-2])$/.test(deadline)) {
      setError('A határidőt így írd be: 2027-06.');
      return;
    }
    setError('');
    onSave({
      id: `${Date.now()}`,
      name,
      target,
      saved: 0,
      deadline: deadline || null,
    });
    form.reset();
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-3">
      <Panel title="Megtakarítási célok" className="xl:col-span-2">
        {goals.length ? (
          <ul className="divide-y divide-line">
            {goals.map((goal) => (
              <Goal key={goal.id} goal={goal} onSave={onSave} onRemove={onRemove} />
            ))}
          </ul>
        ) : (
          <Empty>
            Még nincs célod. Adj meg egy összeget és egy határidőt, és kiszámoljuk,
            mennyit kell havonta félretenned.
          </Empty>
        )}
      </Panel>
      <Panel title="Új cél">
        <form className="space-y-4" noValidate onSubmit={add}>
          <Field label="Cél neve">
            <input
              name="name"
              maxLength={60}
              placeholder="Nyári utazás"
              className={inputClass}
            />
          </Field>
          <Field label="Célösszeg (Ft)">
            <input
              name="target"
              inputMode="numeric"
              placeholder="600 000"
              className={inputClass}
            />
          </Field>
          <Field label="Határidő (nem kötelező)">
            <input
              name="deadline"
              type="month"
              placeholder="2027-06"
              className={inputClass}
            />
          </Field>
          <Button type="submit" variant="primary">
            Cél hozzáadása
          </Button>
          {error && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {error}
            </p>
          )}
        </form>
      </Panel>
    </div>
  );
}
