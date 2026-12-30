import { useRef, useState } from 'react';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { parseBackup, toBackup } from '../../lib/backup';
import { download } from '../../lib/exporting';
import { ImportError } from '../../lib/importing';
import { Button, Panel } from './ui';

const savedOn = (time) =>
  new Date(time).toLocaleDateString('hu-HU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

// `replaces` tells whether own data is lost when a backup is loaded.
export default function Backup({ budget, isDemo, replaces, onRestore }) {
  const [backup, setBackup] = useState(null);
  const [error, setError] = useState('');
  const picker = useRef(null);

  const read = async (file) => {
    if (!file) return;
    setBackup(null);
    setError('');
    try {
      setBackup(parseBackup(await file.text()));
    } catch (problem) {
      setError(
        problem instanceof ImportError
          ? problem.message
          : 'A fájlt nem sikerült megnyitni. Próbáld meg még egyszer.'
      );
    }
  };

  return (
    <Panel title="Biztonsági mentés">
      <p className="text-sm leading-relaxed">
        Az adataid csak ebben a böngészőben vannak meg. Ha törlöd a böngészési adatokat,
        ez is elveszik. A mentésben benne van minden kivonat, módosítás, szabály, keret és
        cél.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        A fájl nincs titkosítva, ezért olyan helyen tartsd, amihez csak te férsz hozzá.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {!isDemo && (
          <Button
            variant="primary"
            onClick={() =>
              download('budget-mentes', 'json', toBackup(budget), 'application/json')
            }
          >
            <ArrowDownTrayIcon className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
            Mentés letöltése
          </Button>
        )}
        <Button onClick={() => picker.current.click()}>Mentés visszatöltése</Button>
        <input
          ref={picker}
          type="file"
          accept=".json,application/json"
          aria-label="Biztonsági mentés kiválasztása"
          className="hidden"
          onChange={(event) => {
            read(event.target.files[0]);
            event.target.value = '';
          }}
        />
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}
      {backup && (
        <div
          role="group"
          aria-label="Mentés visszatöltése"
          className="mt-5 animate-reveal rounded-[22px] bg-white/50 p-4"
        >
          <p className="text-sm">
            A mentés dátuma: {savedOn(backup.savedAt)} Tranzakciók:{' '}
            {backup.state.transactions.length}, szabályok: {backup.state.rules.length},
            keretek: {Object.keys(backup.state.limits).length}, célok:{' '}
            {backup.state.goals.length}.
          </p>
          {replaces && (
            <p className="mt-2 text-sm text-danger">
              A mostani adataid helyére lép, és ezt nem lehet visszavonni.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant={replaces ? 'danger' : 'primary'}
              onClick={() => {
                onRestore(backup.state);
                setBackup(null);
              }}
            >
              {replaces ? 'Lecserélem' : 'Visszatöltöm'}
            </Button>
            <Button autoFocus onClick={() => setBackup(null)}>
              Mégse
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}
