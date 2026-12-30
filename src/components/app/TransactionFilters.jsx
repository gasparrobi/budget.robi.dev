import clsx from 'clsx';
import { useState } from 'react';
import { Listbox } from '@headlessui/react';
import {
  AdjustmentsHorizontalIcon,
  CheckIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';
import { NO_FILTERS, countFilters } from '../../lib/filtering';
import { Button, Field, inputClass, parseAmount } from './ui';

const SORTS = [
  ['date-down', 'Legújabb elöl'],
  ['date-up', 'Legrégebbi elöl'],
  ['amount-down', 'Legnagyobb összeg elöl'],
  ['amount-up', 'Legkisebb összeg elöl'],
  ['partner-up', 'Partner szerint'],
  ['category-up', 'Kategória szerint'],
];

function CategoryFilter({ value, categories, onChange, className }) {
  return (
    <Listbox
      multiple
      value={value}
      onChange={onChange}
      as="div"
      className={clsx('relative', className)}
    >
      <Listbox.Button
        className={clsx(inputClass, 'flex items-center justify-between gap-2 pr-3')}
      >
        <span className="sr-only">Kategóriák: </span>
        <span className="truncate">
          {!value.length
            ? 'Minden kategória'
            : value.length === 1
            ? value[0]
            : `${value.length} kategória`}
        </span>
        <ChevronDownIcon
          className="h-4 w-4 shrink-0 text-muted"
          strokeWidth={2}
          aria-hidden="true"
        />
      </Listbox.Button>
      <Listbox.Options className="absolute z-20 mt-2 max-h-80 w-full min-w-[230px] animate-reveal overflow-auto rounded-[22px] bg-white p-1.5 shadow-[0_12px_32px_rgb(8_8_12/0.16)] outline-none">
        {categories.map((name) => (
          <Listbox.Option
            key={name}
            value={name}
            className="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-2xl px-3 text-[15px]"
          >
            {({ active, selected }) => (
              <>
                <span
                  className={clsx(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                    selected
                      ? 'border-indigo bg-indigo text-white'
                      : 'border-line-strong',
                    active && 'outline outline-2 outline-offset-2 outline-indigo'
                  )}
                >
                  {selected && <CheckIcon className="h-3.5 w-3.5" strokeWidth={2.4} />}
                </span>
                {name}
              </>
            )}
          </Listbox.Option>
        ))}
      </Listbox.Options>
    </Listbox>
  );
}

export default function TransactionFilters({
  filters,
  categories,
  sort,
  onChange,
  onSort,
}) {
  const [open, setOpen] = useState(false);
  // Clearing the filters also has to empty the amount fields, which keep their own text.
  const [cleared, setCleared] = useState(0);
  const set = (change) => onChange({ ...filters, ...change });
  // On phones everything but the search waits behind the button.
  const folded = !open && 'max-[639px]:hidden';
  const inside = ['from', 'to', 'min', 'max'].filter(
    (key) => filters[key] !== NO_FILTERS[key]
  ).length;

  return (
    <div className="mb-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_170px_210px_190px_auto]">
        <input
          type="search"
          aria-label="Keresés partnerre vagy kategóriára"
          placeholder="Partner vagy kategória"
          className={inputClass}
          value={filters.query}
          onChange={(event) => set({ query: event.target.value })}
        />
        <select
          aria-label="Bevétel vagy kiadás"
          className={clsx(inputClass, folded)}
          value={filters.direction}
          onChange={(event) => set({ direction: event.target.value })}
        >
          <option value="">Minden irány</option>
          <option value="out">Kiadás</option>
          <option value="in">Bevétel</option>
        </select>
        <CategoryFilter
          value={filters.categories}
          categories={categories}
          className={folded}
          onChange={(value) => set({ categories: value })}
        />
        <select
          aria-label="Állapot"
          className={clsx(inputClass, folded)}
          value={filters.state}
          onChange={(event) => set({ state: event.target.value })}
        >
          <option value="">Minden állapot</option>
          <option value="counted">Beleszámít</option>
          <option value="excluded">Kihagyott</option>
          <option value="moved">Átsorolt</option>
          <option value="removed">Törölt</option>
        </select>
        <select
          aria-label="Rendezés"
          className={clsx(inputClass, 'md:hidden', folded)}
          value={`${sort.by}-${sort.down ? 'down' : 'up'}`}
          onChange={(event) => {
            const [by, way] = event.target.value.split('-');
            onSort({ by, down: way === 'down' });
          }}
        >
          {SORTS.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
          {!SORTS.some(([id]) => id === `${sort.by}-${sort.down ? 'down' : 'up'}`) && (
            <option value={`${sort.by}-down`}>Fordított ábécérend</option>
          )}
        </select>
        <Button aria-expanded={open} onClick={() => setOpen(!open)}>
          <AdjustmentsHorizontalIcon
            className="h-5 w-5"
            strokeWidth={1.4}
            aria-hidden="true"
          />
          <span className="sm:hidden">Szűrés és rendezés</span>
          <span className="max-[639px]:hidden">
            Dátum, összeg{inside > 0 && ` (${inside})`}
          </span>
        </Button>
      </div>
      {open && (
        <div
          key={cleared}
          className="mt-3 grid animate-reveal grid-cols-2 gap-3 rounded-[22px] bg-white/40 p-4 md:grid-cols-4"
        >
          <Field label="Ettől a naptól">
            <input
              type="date"
              className={`${inputClass} !px-4`}
              value={filters.from}
              max={filters.to || undefined}
              onChange={(event) => set({ from: event.target.value })}
            />
          </Field>
          <Field label="Eddig a napig">
            <input
              type="date"
              className={`${inputClass} !px-4`}
              value={filters.to}
              min={filters.from || undefined}
              onChange={(event) => set({ to: event.target.value })}
            />
          </Field>
          <Field label="Legalább (Ft)">
            <input
              inputMode="numeric"
              placeholder="5 000"
              className={inputClass}
              defaultValue={filters.min ?? ''}
              onChange={(event) => set({ min: parseAmount(event.target.value) })}
            />
          </Field>
          <Field label="Legfeljebb (Ft)">
            <input
              inputMode="numeric"
              placeholder="50 000"
              className={inputClass}
              defaultValue={filters.max ?? ''}
              onChange={(event) => set({ max: parseAmount(event.target.value) })}
            />
          </Field>
        </div>
      )}
      {countFilters(filters) > 0 && (
        <Button
          variant="quiet"
          className="-ml-3 mt-2 !px-3"
          onClick={() => {
            onChange(NO_FILTERS);
            setCleared(cleared + 1);
          }}
        >
          Szűrők törlése ({countFilters(filters)})
        </Button>
      )}
    </div>
  );
}
