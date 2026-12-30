import clsx from 'clsx';
import { useMemo, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { COLORS } from '../../lib/colors';
import Amount from './Amount';
import CategoryIcon, { ICONS, iconOf } from './CategoryIcon';
import { Button, Empty, Field, Panel, inputClass } from './ui';

const COLOR_NAMES = [
  'Indigó',
  'Rózsaszín',
  'Zöld',
  'Égkék',
  'Okker',
  'Fenyőzöld',
  'Szilva',
  'Téglavörös',
];
const same = (a, b) => a.toLocaleLowerCase('hu') === b.toLocaleLowerCase('hu');

const Choice = ({ label, checked, group, onPick, children }) => (
  <label className="relative flex h-11 w-11 cursor-pointer items-center justify-center">
    <input
      type="radio"
      name={group}
      aria-label={label}
      title={label}
      checked={checked}
      onChange={onPick}
      className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
    />
    <span className="pointer-events-none flex h-9 w-9 items-center justify-center rounded-full ring-ink transition-colors peer-checked:bg-white peer-checked:ring-2 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-indigo peer-hover:bg-white/70">
      {children}
    </span>
  </label>
);

function Editor({ item, others, styles, color, onRename, onStyle, onClose }) {
  const [name, setName] = useState(item.name);
  const [target, setTarget] = useState('');
  const clean = name.trim().replace(/\s+/g, ' ');
  const existing = others.find((other) => same(other, clean));
  const style = styles[item.name] ?? {};
  const icon = iconOf(item.name, styles);

  return (
    <div className="animate-reveal pb-5 sm:pl-14">
      <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (clean && clean !== item.name) onRename(existing ?? clean);
          }}
        >
          <Field label="Név">
            <span className="flex gap-2">
              <input
                autoFocus
                maxLength={40}
                autoComplete="off"
                className={inputClass}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                className="shrink-0"
                disabled={!clean || clean === item.name}
              >
                {existing ? 'Összevonás' : 'Átnevezés'}
              </Button>
            </span>
          </Field>
          {existing && (
            <p role="status" className="mt-2 text-sm text-muted">
              Már van „{existing}” kategória, ezért a kettő összevonódik.
            </p>
          )}
        </form>
        {others.length > 0 && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (target) onRename(target);
            }}
          >
            <Field label="Összevonás egy másikkal">
              <span className="flex gap-2">
                <select
                  className={inputClass}
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                >
                  <option value="" disabled>
                    Válassz kategóriát
                  </option>
                  {others.map((other) => (
                    <option key={other}>{other}</option>
                  ))}
                </select>
                <Button type="submit" className="shrink-0" disabled={!target}>
                  Összevonás
                </Button>
              </span>
            </Field>
          </form>
        )}
      </div>

      <fieldset className="mt-4">
        <legend className="text-sm text-muted">Szín</legend>
        <div className="-ml-1 mt-1 flex flex-wrap items-center">
          {COLORS.map((value, index) => (
            <Choice
              key={value}
              group={`color-${item.name}`}
              label={COLOR_NAMES[index]}
              checked={style.color === value}
              onPick={() => onStyle({ ...style, color: value })}
            >
              <span className="h-6 w-6 rounded-full" style={{ background: value }} />
            </Choice>
          ))}
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 pl-2 text-[15px]">
            <input
              type="radio"
              name={`color-${item.name}`}
              className="h-5 w-5 border-line-strong bg-white/70 text-indigo focus:ring-indigo"
              checked={!style.color}
              onChange={() => onStyle({ ...style, color: undefined })}
            />
            Automatikus
          </label>
        </div>
      </fieldset>

      <fieldset className="mt-3">
        <legend className="text-sm text-muted">Ikon</legend>
        <div className="-ml-1 mt-1 flex flex-wrap">
          {Object.entries(ICONS).map(([key, { icon: Icon, label }]) => (
            <Choice
              key={key}
              group={`icon-${item.name}`}
              label={label}
              checked={icon === key}
              onPick={() => onStyle({ ...style, icon: key })}
            >
              <Icon
                className="h-5 w-5"
                strokeWidth={1.4}
                style={{ color }}
                aria-hidden="true"
              />
            </Choice>
          ))}
        </div>
      </fieldset>
      <Button className="mt-4" onClick={onClose}>
        Kész
      </Button>
    </div>
  );
}

// `transactions` are the parts of everything that is not deleted.
export default function Categories({
  transactions,
  limits,
  rules,
  styles,
  colorOf,
  onRename,
  onStyle,
  onUndo,
}) {
  const [open, setOpen] = useState(null);
  const [done, setDone] = useState(null);

  const items = useMemo(() => {
    const found = new Map();
    const at = (name) => {
      if (!found.has(name)) found.set(name, { name, count: 0, out: 0, in: 0, rules: 0 });
      return found.get(name);
    };
    transactions.forEach((tx) => {
      const item = at(tx.category);
      item.count += 1;
      if (!tx.excluded) item[tx.direction] += tx.amount;
    });
    Object.keys(limits).forEach(at);
    rules.forEach((rule) => {
      at(rule.category).rules += 1;
    });
    return [...found.values()].sort((a, b) => a.name.localeCompare(b.name, 'hu'));
  }, [transactions, limits, rules]);

  const rename = (item, to) => {
    const merged = items.some((other) => other.name === to);
    const joined = merged && item.name in limits && to in limits;
    const undo = onRename(item.name, to);
    setDone({
      undo,
      text: merged
        ? `${item.name} beolvadt ide: ${to}.${joined ? ' A két keret összeadódott.' : ''}`
        : `${item.name} új neve: ${to}.`,
    });
    setOpen(merged ? null : to);
  };

  return (
    <Panel>
      <p className="mb-2 max-w-prose text-sm text-muted">
        Az új név a később feltöltött kivonatokra is érvényes. A keretek, a szabályok és a
        módosításaid vele mennek.
      </p>
      {items.length ? (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.name}>
              <div className="flex items-center gap-3 py-2.5">
                <CategoryIcon name={item.name} color={colorOf(item.name)} />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate" title={item.name}>
                    {item.name}
                  </h3>
                  <p className="flex flex-wrap gap-x-3 text-sm text-muted">
                    <span className="whitespace-nowrap">{item.count} tranzakció</span>
                    {item.name in limits && (
                      <span className="whitespace-nowrap">
                        Keret: <Amount value={limits[item.name]} />
                      </span>
                    )}
                    {item.rules > 0 && (
                      <span className="whitespace-nowrap">{item.rules} szabály</span>
                    )}
                  </p>
                </div>
                <p className="hidden shrink-0 text-right tabular-nums sm:block">
                  <Amount value={item.out || item.in} />
                  <span className="block text-sm text-muted">
                    {item.out ? 'kiadás' : item.in ? 'bevétel' : ''}
                  </span>
                </p>
                <Button
                  variant="quiet"
                  className="-mr-3 !px-3"
                  aria-expanded={open === item.name}
                  aria-label={`Szerkesztés: ${item.name}`}
                  onClick={() => setOpen(open === item.name ? null : item.name)}
                >
                  Szerkesztés
                </Button>
              </div>
              {open === item.name && (
                <Editor
                  item={item}
                  others={items.map((other) => other.name).filter((n) => n !== item.name)}
                  styles={styles}
                  color={colorOf(item.name)}
                  onRename={(to) => rename(item, to)}
                  onStyle={(style) => {
                    onStyle(item.name, style);
                    // Undoing an older rename now would also undo this choice.
                    setDone(null);
                  }}
                  onClose={() => setOpen(null)}
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Nincs még kategória.</Empty>
      )}
      <div
        role="status"
        className={clsx(
          'fixed inset-x-3 bottom-[calc(84px+env(safe-area-inset-bottom))] z-30 lg:sticky lg:bottom-8',
          done && 'lg:mt-5'
        )}
      >
        {done && (
          <div className="flex animate-reveal flex-wrap items-center gap-x-4 rounded-panel bg-white py-2 pl-5 pr-2 text-sm shadow-[0_12px_32px_rgb(8_8_12/0.16)]">
            <p className="min-w-0 flex-1 basis-40 py-1">{done.text}</p>
            <div className="ml-auto flex">
              <Button
                variant="quiet"
                onClick={() => {
                  onUndo(done.undo);
                  setDone(null);
                  setOpen(null);
                }}
              >
                Visszavonás
              </Button>
              <Button
                variant="quiet"
                className="!px-3"
                aria-label="Üzenet bezárása"
                onClick={() => setDone(null)}
              >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
