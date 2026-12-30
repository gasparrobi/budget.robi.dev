import { formatDate } from '../../lib/format';
import Amount, { BigAmount } from './Amount';
import { Panel } from './ui';

// A forecast is never exact, so it is shown in round hundreds.
export const rounded = (value) => Math.round(value / 100) * 100;

const Line = ({ label, value }) => (
  <div className="flex justify-between gap-4 py-1.5">
    <dt className="text-muted">{label}</dt>
    <dd className="whitespace-nowrap tabular-nums">
      <Amount value={value} />
    </dd>
  </div>
);

export default function Forecast({ forecast }) {
  const { total, bills, asOf, daysLeft } = forecast;
  return (
    <Panel title="Hó végére várhatóan">
      <p className="-mt-3 text-[32px] font-light leading-none tracking-[-0.02em] sm:text-[38px]">
        <span className="text-soft">~ </span>
        <BigAmount value={rounded(total.total)} />
      </p>
      <dl className="mt-5 text-[15px]">
        <Line label="Eddig elköltve" value={total.spent} />
        <Line label="Még várható számlák" value={rounded(total.bills)} />
        <Line label="Mindennapi költés" value={rounded(total.everyday)} />
      </dl>
      {bills.length > 0 && (
        <>
          <h3 className="mt-4 border-t border-line pt-4 text-sm text-muted">
            Ezek a számlák jönnek még
          </h3>
          <ul className="mt-1 text-sm">
            {bills.map((bill) => (
              <li
                key={`${bill.partner}|${bill.amount}|${bill.date}`}
                className="flex justify-between gap-4 py-1.5"
              >
                <span className="min-w-0">
                  <span className="block truncate" title={bill.partner}>
                    {bill.partner}
                  </span>
                  <span className="text-muted">
                    {bill.date ? `${formatDate(bill.date)} körül` : 'bármelyik nap'}
                  </span>
                </span>
                <span className="whitespace-nowrap tabular-nums">
                  <Amount value={bill.amount} />
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 text-sm text-muted">
        Becslés az utolsó tranzakció napja ({formatDate(asOf)}) alapján, a hátralévő{' '}
        {daysLeft} napra. A mindennapi költést az elmúlt 90 napból számoljuk.
      </p>
    </Panel>
  );
}
