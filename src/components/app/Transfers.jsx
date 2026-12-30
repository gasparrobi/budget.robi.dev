import { formatDate } from '../../lib/format';
import Amount, { BigAmount } from './Amount';
import { Button, Empty, Panel } from './ui';

const REASON = {
  back: 'Ugyanaz az összeg pár napon belül kiment és vissza is jött. Átvezetés vagy visszatérítés lehet.',
  pair: 'Ugyanaz az összeg pár napon belül kiment és be is jött.',
  name: 'A neve vagy a kategóriája alapján saját számla vagy megtakarítás.',
  card: 'Hitelkártya-törlesztésnek tűnik. Csak akkor hagyd ki, ha a kártya vásárlásait is feltöltötted, különben azok a kiadások hiányozni fognak.',
};

const nameOf = (group) => group.partners.join(' → ');

function Group({ group, children }) {
  return (
    <li className="py-4">
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 break-words">{nameOf(group)}</h3>
        <p className="shrink-0 whitespace-nowrap text-xl font-light leading-snug">
          <BigAmount value={group.amount} />
        </p>
      </div>
      <p className="mt-1 max-w-prose text-sm text-muted">{REASON[group.kind]}</p>
      <div className="mt-1 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <details className="min-w-0 text-sm">
          <summary
            aria-label={`${group.transactions.length} tranzakció: ${nameOf(group)}`}
            className="w-max cursor-pointer rounded py-3 text-muted hover:text-ink"
          >
            {group.transactions.length} tranzakció
          </summary>
          <ul className="mb-2 max-h-64 w-52 max-w-full overflow-auto tabular-nums min-[400px]:w-64">
            {group.transactions.map((tx) => (
              <li key={tx.id} className="flex justify-between gap-6 py-1">
                <span className="text-muted">{formatDate(tx.date)}</span>
                <span className="whitespace-nowrap">
                  {tx.direction === 'out' ? '−' : '+'}
                  <Amount value={tx.amount} />
                </span>
              </li>
            ))}
          </ul>
        </details>
        <div className="ml-auto flex flex-wrap justify-end gap-2">{children}</div>
      </div>
    </li>
  );
}

// Money moved between the user's own accounts. `onAnswer(key, answer)` takes 'own', 'not',
// or nothing to ask again.
export default function Transfers({ open, own, not, onAnswer }) {
  const answered = (title, groups, note) =>
    groups.length > 0 && (
      <Panel title={title}>
        {note && <p className="-mt-3 mb-2 max-w-prose text-sm text-muted">{note}</p>}
        <ul className="divide-y divide-line">
          {groups.map((group) => (
            <li key={group.key} className="flex items-center gap-3 py-1">
              <span className="min-w-0 flex-1 truncate" title={nameOf(group)}>
                {nameOf(group)}
              </span>
              <Amount value={group.amount} className="shrink-0 text-sm text-muted" />
              <Button
                variant="quiet"
                className="-mr-3 !px-3"
                aria-label={`Visszavonás: ${nameOf(group)}`}
                onClick={() => onAnswer(group.key)}
              >
                Visszavonás
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
    );

  return (
    <div className="space-y-4">
      <Panel title="Átvezetésnek tűnik">
        <p className="-mt-3 max-w-prose text-sm text-muted">
          Ha a saját számláid között mozgatsz pénzt, az bevételnek és kiadásnak is
          látszhat. Amit kihagysz, az a listában marad, de nem számít bele az összegekbe,
          és a később feltöltött hasonlókra is érvényes.
        </p>
        {open.length ? (
          <ul className="-mb-4 mt-2 divide-y divide-line">
            {open.map((group) => (
              <Group key={group.key} group={group}>
                <Button
                  variant="quiet"
                  aria-label={`Maradjon benne: ${nameOf(group)}`}
                  onClick={() => onAnswer(group.key, 'not')}
                >
                  Maradjon benne
                </Button>
                <Button
                  variant="primary"
                  aria-label={`Kihagyom: ${nameOf(group)}`}
                  onClick={() => onAnswer(group.key, 'own')}
                >
                  Kihagyom
                </Button>
              </Group>
            ))}
          </ul>
        ) : (
          <Empty>Nincs átnézni való átvezetés.</Empty>
        )}
      </Panel>
      {answered('Kihagyva az összegekből', own)}
      {answered('Benne maradt az összegekben', not)}
    </div>
  );
}
