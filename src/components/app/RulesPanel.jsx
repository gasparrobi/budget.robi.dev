import { useId, useMemo, useState } from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { applyEdits } from '../../lib/stats';
import { cleanText, putRule, ruleFinder, ruleKey } from '../../lib/rules';
import CategoryPicker from './CategoryPicker';
import { Button, Field, inputClass } from './ui';

const EMPTY = { text: '', direction: '', category: '' };
const DIRECTIONS = { '': 'Kiadás és bevétel', out: 'Csak kiadás', in: 'Csak bevétel' };

export default function RulesPanel({ transactions, edits, rules, categories, onRules }) {
  const [draft, setDraft] = useState(EMPTY);
  const [error, setError] = useState('');
  const partnerList = useId();
  const set = (change) => {
    setDraft({ ...draft, ...change });
    setError('');
  };

  const partners = useMemo(
    () =>
      [...new Set(transactions.map((tx) => tx.partner))].sort((a, b) =>
        a.localeCompare(b, 'hu')
      ),
    [transactions]
  );
  const uses = useMemo(() => {
    const find = ruleFinder(rules);
    const counts = new Map();
    transactions.forEach((tx) => {
      const rule = find(tx);
      if (rule) counts.set(rule, (counts.get(rule) ?? 0) + 1);
    });
    return counts;
  }, [transactions, rules]);

  // What the draft would do, before it is saved.
  const preview = useMemo(() => {
    if (!cleanText(draft.text)) return null;
    const matches = ruleFinder([draft]);
    const next = applyEdits(transactions, edits, putRule(rules, draft));
    return {
      matching: transactions.filter(matches).length,
      moving: draft.category
        ? next.filter((tx, index) => tx.category !== transactions[index].category).length
        : null,
    };
  }, [transactions, edits, rules, draft]);

  const save = (event) => {
    event.preventDefault();
    if (!cleanText(draft.text) || !draft.category) {
      setError('Írd be a partner nevét vagy egy részét, és válassz kategóriát.');
      return;
    }
    const text = cleanText(draft.text);
    onRules(putRule(rules, draft), `Szabály elmentve: ${text} → ${draft.category}.`);
    setDraft(EMPTY);
  };

  return (
    <section
      aria-label="Partnerszabályok"
      className="mb-5 mt-2 animate-reveal rounded-[22px] bg-white/40 p-4 sm:p-5"
    >
      <p className="max-w-prose text-sm text-muted">
        A szabály a mostani és a később feltöltött tranzakciókra is érvényes. Amit kézzel
        soroltál be, azt nem írja felül.
      </p>
      {rules.length > 0 && (
        <ul className="mt-3 divide-y divide-line">
          {rules.map((rule) => (
            <li
              key={ruleKey(rule)}
              className="grid grid-cols-[1fr_auto] items-center gap-x-3 py-2 md:grid-cols-[1fr_20px_230px_auto]"
            >
              <span className="min-w-0">
                <span className="block truncate" title={rule.text}>
                  {rule.text}
                </span>
                <span className="text-sm text-muted">
                  {rule.direction && `${DIRECTIONS[rule.direction]}, `}
                  {uses.get(rule) ?? 0} tranzakció
                </span>
              </span>
              <ArrowRightIcon
                className="hidden h-5 w-5 text-muted md:block"
                strokeWidth={1.4}
                aria-hidden="true"
              />
              <div className="order-3 col-span-2 -ml-3 md:order-none md:col-span-1 md:ml-0">
                <CategoryPicker
                  label={`Kategória ehhez: ${rule.text}`}
                  value={rule.category}
                  categories={categories}
                  className="!bg-transparent !pl-3 hover:!bg-white/60 focus:!bg-white"
                  onPick={(category) =>
                    onRules(
                      putRule(rules, { ...rule, category }),
                      `Szabály módosítva: ${rule.text} → ${category}.`
                    )
                  }
                />
              </div>
              <Button
                variant="quiet"
                className="!px-3"
                aria-label={`Szabály törlése: ${rule.text}`}
                onClick={() =>
                  onRules(
                    rules.filter((item) => item !== rule),
                    `Szabály törölve: ${rule.text}.`
                  )
                }
              >
                Törlés
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        noValidate
        onSubmit={save}
        className="mt-4 grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_200px_230px_auto]"
      >
        <Field label="A partner neve tartalmazza">
          <input
            list={partnerList}
            autoComplete="off"
            maxLength={80}
            placeholder="Lidl"
            className={inputClass}
            value={draft.text}
            onChange={(event) => set({ text: event.target.value })}
          />
        </Field>
        <datalist id={partnerList}>
          {partners.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <Field label="Melyik irányra">
          <select
            className={inputClass}
            value={draft.direction}
            onChange={(event) => set({ direction: event.target.value })}
          >
            {Object.entries(DIRECTIONS).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex flex-col gap-1.5 text-sm text-muted">
          <span aria-hidden="true">Ide kerüljön</span>
          <CategoryPicker
            label="Ide kerüljön"
            placeholder="Válassz kategóriát"
            value={draft.category}
            categories={categories}
            onPick={(category) => set({ category })}
          />
        </div>
        <Button type="submit" variant="primary">
          Szabály mentése
        </Button>
      </form>
      <p role="status" className="mt-2 min-h-[20px] text-sm text-muted">
        {preview &&
          `${preview.matching} tranzakcióra illik${
            preview.moving === null
              ? ''
              : `, ${preview.moving} kerül át másik kategóriába`
          }.`}
      </p>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
