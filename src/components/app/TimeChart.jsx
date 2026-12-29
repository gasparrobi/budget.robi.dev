import { useContext, useEffect, useRef, useState } from 'react';
import { formatFt, formatShort } from '../../lib/format';
import { HideContext, useAmount } from './Amount';

const HEIGHT = 360;
const TOP = 12;
const BOTTOM = 28;

const niceMax = (value) => {
  if (value <= 0) return 1;
  const unit = 10 ** Math.floor(Math.log10(value));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((step) => step * unit >= value) * unit;
};

const columnPath = (x, y, width, base) => {
  const r = Math.min(4, width / 2, base - y);
  return `M${x},${base}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${
    x + width
  },${y} ${x + width},${y + r}V${base}Z`;
};

const linePath = (points) =>
  points.map(([x, y], index) => `${index ? 'L' : 'M'}${x},${y}`).join('');

// Series: { id, name, kind: 'column' | 'line' | 'area', color, values }.
// A null value ends a line early, for example in a month that is still running.
export default function TimeChart({ title, points, series }) {
  const wrap = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(null);
  const hidden = useContext(HideContext);
  const amount = useAmount();

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(wrap.current);
    return () => observer.disconnect();
  }, []);

  const left = hidden ? 0 : 48;
  const band = points.length ? (width - left) / points.length : 0;
  const base = HEIGHT - BOTTOM;
  const max = niceMax(
    Math.max(...series.flatMap((item) => item.values.map((v) => v ?? 0)), 0)
  );
  const x = (index) => left + band * (index + 0.5);
  const y = (value) => base - (value / max) * (base - TOP);
  const labelEvery = Math.max(1, Math.ceil(44 / (band || 1)));
  const focus = active === null ? null : Math.min(active, points.length - 1);

  const selectAt = (event) => {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const index = Math.floor((offset - left) / band);
    setActive(index >= 0 && index < points.length ? index : null);
  };

  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((focus === null ? -1 : focus) + step < 0 ? 0 : (focus ?? -1) + step);
  };

  return (
    <figure className="m-0">
      <figcaption className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {series.map((item) => (
          <span key={item.id} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={
                item.kind === 'column' ? 'h-3 w-3 rounded-sm' : 'h-0.5 w-4 rounded'
              }
              style={{ background: item.color }}
            />
            {item.name}
          </span>
        ))}
      </figcaption>

      <div ref={wrap} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`${title}. A bal és jobb nyíllal lépkedhetsz az értékek között.`}
            tabIndex={0}
            className="block touch-pan-y rounded-lg"
            onKeyDown={onKeyDown}
            onFocus={(event) => {
              if (event.currentTarget.matches(':focus-visible')) {
                setActive((current) => current ?? points.length - 1);
              }
            }}
            onBlur={() => setActive(null)}
            onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
            onPointerDown={selectAt}
            onPointerMove={selectAt}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((step) => (
              <g key={step}>
                <line
                  x1={left}
                  x2={width}
                  y1={y(max * step)}
                  y2={y(max * step)}
                  stroke="#e4e8ee"
                />
                {!hidden && (
                  <text
                    x={0}
                    y={y(max * step) + 4}
                    className="fill-muted text-xs tabular-nums"
                  >
                    {formatShort(max * step)}
                  </text>
                )}
              </g>
            ))}
            {focus !== null && (
              <rect
                x={left + band * focus}
                y={TOP}
                width={band}
                height={base - TOP}
                rx={6}
                fill="#0a0b0f"
                opacity={0.05}
              />
            )}
            {series
              .filter((item) => item.kind === 'column')
              .map((item) => {
                const size = Math.min(24, band * 0.6);
                return item.values.map(
                  (value, index) =>
                    value > 0 && (
                      <path
                        key={`${item.id}-${points[index].id}`}
                        d={columnPath(x(index) - size / 2, y(value), size, base)}
                        fill={item.color}
                      />
                    )
                );
              })}
            {series
              .filter((item) => item.kind !== 'column')
              .map((item) => {
                const path = item.values.flatMap((value, index) =>
                  value === null ? [] : [[x(index), y(value)]]
                );
                if (!path.length) return null;
                const end = path[path.length - 1];
                const value = focus === null ? null : item.values[focus];
                const mark = value === null ? end : [x(focus), y(value)];
                return (
                  <g key={item.id}>
                    {item.kind === 'area' && (
                      <path
                        d={`${linePath(path)}L${end[0]},${base}L${path[0][0]},${base}Z`}
                        fill={item.color}
                        opacity={0.1}
                      />
                    )}
                    <path
                      d={linePath(path)}
                      fill="none"
                      stroke={item.color}
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={mark[0]}
                      cy={mark[1]}
                      r={5}
                      fill={item.color}
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  </g>
                );
              })}
            {points.map(
              (point, index) =>
                index % labelEvery === 0 && (
                  <text
                    key={point.id}
                    x={x(index)}
                    y={HEIGHT - 6}
                    textAnchor="middle"
                    className="fill-muted text-xs"
                  >
                    {point.label}
                  </text>
                )
            )}
          </svg>
        )}
        {focus !== null && width > 0 && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 w-max max-w-[220px] rounded-lg border border-line bg-white px-3 py-2 text-sm shadow-lg"
            style={
              x(focus) > width / 2
                ? { right: width - x(focus) + band / 2 + 4 }
                : { left: x(focus) + band / 2 + 4 }
            }
          >
            <p className="mb-1 font-semibold">{points[focus].title}</p>
            {series.map(
              (item) =>
                item.values[focus] !== null && (
                  <p key={item.id} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2 text-muted">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ background: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {amount(item.values[focus])}
                    </span>
                  </p>
                )
            )}
          </div>
        )}
      </div>

      <details className="mt-3 text-sm">
        <summary className="w-max cursor-pointer rounded font-semibold text-action">
          Adatok táblázatban
        </summary>
        <div className="mt-3 max-h-72 overflow-auto">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-semibold">Időszak</th>
                {series.map((item) => (
                  <th key={item.id} className="py-2 pr-4 text-right font-semibold">
                    {item.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {points.map((point, index) => (
                <tr key={point.id} className="border-b border-line last:border-0">
                  <td className="py-2 pr-4">{point.title}</td>
                  {series.map((item) => (
                    <td key={item.id} className="py-2 pr-4 text-right">
                      {item.values[index] === null
                        ? '–'
                        : hidden
                        ? amount(0)
                        : formatFt(item.values[index])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
