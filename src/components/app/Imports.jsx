import clsx from 'clsx';
import { useState } from 'react';
import { ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import { formatDate } from '../../lib/format';
import Backup from './Backup';
import { Button, ConfirmButton, Empty, Panel } from './ui';

export default function Imports({
  budget,
  isDemo,
  hasSaved,
  onFile,
  busy,
  onDrop,
  onRestore,
  onDeleteAll,
}) {
  const { imports } = budget;
  const [over, setOver] = useState(false);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="grid items-start gap-4 xl:grid-cols-3">
      <Panel title="Kivonat feltöltése" className="xl:col-span-2">
        <label
          className={clsx(
            'flex cursor-pointer flex-col items-center gap-2 rounded-[22px] border border-dashed px-6 py-12 text-center transition-colors focus-within:border-indigo hover:border-ink hover:bg-white/40',
            over ? 'border-indigo bg-white/70' : 'border-line-strong'
          )}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setOver(false);
            onFile(event.dataTransfer.files[0]);
          }}
        >
          <span className="disc mb-1 h-14 w-14">
            <ArrowUpTrayIcon
              className="h-6 w-6 text-indigo"
              strokeWidth={1.4}
              aria-hidden="true"
            />
          </span>
          <span className="text-lg">
            {busy ? 'Feldolgozás…' : 'Válassz egy fájlt, vagy húzd ide'}
          </span>
          <span className="text-sm text-muted">
            OTP InternetBankból letöltött tranzakciólista, xlsx formátumban
          </span>
          <input
            type="file"
            accept=".xlsx,.xls"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              onFile(event.target.files[0]);
              event.target.value = '';
            }}
          />
        </label>
        <p className="mt-4 max-w-prose text-sm text-muted">
          Több kivonatot is feltölthetsz. Ha átfedik egymást, a közös tranzakciókat csak
          egyszer számoljuk.
        </p>

        <h3 className="mb-2 mt-8 text-lg font-light text-muted">Feltöltött kivonatok</h3>
        {imports.length ? (
          <ul className="divide-y divide-line">
            {imports.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-normal">{item.name}</span>
                  <span className="text-sm text-muted">
                    {formatDate(item.from)} – {formatDate(item.to)}, {item.count}{' '}
                    tranzakció
                  </span>
                </span>
                <ConfirmButton
                  aria-label={`${item.name} törlése`}
                  question="Törlöd ezt a kivonatot?"
                  onConfirm={() => onDrop(item.id)}
                >
                  Törlés
                </ConfirmButton>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>
            {isDemo
              ? 'Most demó adatokat látsz. Az első feltöltés a demó helyére lép.'
              : 'Nincs feltöltött kivonat.'}
          </Empty>
        )}
      </Panel>

      <div className="space-y-4">
        <Backup
          budget={budget}
          isDemo={isDemo}
          replaces={!isDemo || hasSaved}
          onRestore={onRestore}
        />
        <Panel title="Hol vannak az adataim?">
          <p className="text-sm leading-relaxed">
            A fájlt a böngésződ dolgozza fel, és az adatokat ezen az eszközön tárolja. A
            tranzakcióid nem kerülnek szerverre. Aki használja ezt a böngészőprofilt,
            láthatja őket.
          </p>
          {!isDemo && (
            <div className="mt-6 border-t border-line pt-5">
              {confirming ? (
                <>
                  <p className="mb-3 text-sm">
                    Minden kivonat, módosítás, szabály, keret és cél törlődik. Ezt nem
                    lehet visszavonni.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="danger"
                      onClick={() => {
                        onDeleteAll();
                        setConfirming(false);
                      }}
                    >
                      Mindent törlök
                    </Button>
                    <Button autoFocus onClick={() => setConfirming(false)}>
                      Mégse
                    </Button>
                  </div>
                </>
              ) : (
                <Button onClick={() => setConfirming(true)}>Minden adat törlése</Button>
              )}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
