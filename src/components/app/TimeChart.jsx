import { useContext, useEffect, useId, useRef, useState } from 'react';
import { INK } from '../../lib/colors';
import { formatFt } from '../../lib/format';
import { BigAmount, HideContext, useAmount } from './Amount';
import Delta from './Delta';

const TOP = 14;
const BOTTOM = 30;

// A smooth line that never swings past its own points (monotone cubic).
const smooth = (points) => {
  if (points.length < 2) return points.length ? `M${points[0]}` : '';
  const slopes = points
    .slice(1)
    .map(([x, y], i) => (y - points[i][1]) / (x - points[i][0] || 1));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i];
    const after = slopes[i] ?? slopes[i - 1];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return points.slice(1).reduce((path, [x, y], i) => {
    const [px, py] = points[i];
    const third = (x - px) / 3;
    return `${path}C${px + third},${py + tangents[i] * third} ${x - third},${
      y - tangents[i + 1] * third
    } ${x},${y}`;
  }, `M${points[0]}`);
};

// Series: { id, name, kind: 'area' | 'line', color, values }. The first series leads: the
// large amount above the chart is its value at the chosen point.
// A null value ends a line early, for example in a month that is still running.
export default function TimeChart({
  title,
  points,
  series,
  compare,
  action,
  height = 250,
}) {
  const wrap = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(null);
  const hidden = useContext(HideContext);
  const amount = useAmount();
  const fade = useId().replace(/:/g, '');

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(wrap.current);
    return () => observer.disconnect();
  }, []);

  const lead = series[0];
  const last = lead.values.reduce(
    (found, value, index) => (value === null ? found : index),
    0
  );
  const focus = Math.min(active ?? last, points.length - 1);
  const band = points.length ? width / points.length : 0;
  const base = height - BOTTOM;
  const max =
    Math.max(...series.flatMap((item) => item.values.map((v) => v ?? 0)), 1) * 1.08;
  const x = (index) => band * (index + 0.5);
  const y = (value) => base - (value / max) * (base - TOP);
  const labelEvery = Math.max(1, Math.ceil(46 / (band || 1)));
  const marked = lead.values[focus] !== null;

  const selectAt = (event) => {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setActive(Math.min(Math.max(Math.floor(offset / band), 0), points.length - 1));
  };

  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive(Math.min(Math.max(focus + step, 0), points.length - 1));
  };

  return (
    <figure className="m-0">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-light text-muted">{title}</h2>
        {action}
      </div>
      <div role="status">
        <p className="mt-1 text-[34px] font-light leading-tight tracking-[-0.02em] sm:text-[40px]">
          {marked ? <BigAmount value={lead.values[focus]} /> : '–'}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span>{points[focus]?.title}</span>
          {marked && compare && <Delta {...compare(focus)} />}
        </p>
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {series.map((item) => (
          <span key={item.id} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded"
              style={{ background: item.color }}
            />
            {item.name}
            {item !== lead && item.values[focus] !== null && (
              <span className="tabular-nums text-ink">{amount(item.values[focus])}</span>
            )}
          </span>
        ))}
      </figcaption>

      <div ref={wrap} className="mt-2" style={{ height }}>
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`${title}. A bal és jobb nyíllal lépkedhetsz az értékek között.`}
            tabIndex={0}
            className="block touch-pan-y overflow-visible rounded-2xl"
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
            onPointerDown={selectAt}
            onPointerMove={selectAt}
          >
            <defs>
              <linearGradient id={fade} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#d9d3f5" stopOpacity="0.95" />
                <stop offset="1" stopColor="#dedcf0" stopOpacity="0.45" />
              </linearGradient>
            </defs>
            {series.map((item) => {
              const path = item.values.flatMap((value, index) =>
                value === null ? [] : [[x(index), y(value)]]
              );
              if (!path.length) return null;
              return (
                <g key={item.id}>
                  {item.kind === 'area' && (
                    <path
                      d={`${smooth(path)}L${path[path.length - 1][0]},${base}L${
                        path[0][0]
                      },${base}Z`}
                      fill={`url(#${fade})`}
                    />
                  )}
                  <path
                    d={smooth(path)}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
            {marked && (
              <g>
                <rect
                  x={x(focus) - Math.max(band, 14) / 2}
                  y={y(lead.values[focus])}
                  width={Math.max(band, 14)}
                  height={base - y(lead.values[focus])}
                  fill="#fff"
                  opacity={0.4}
                />
                <path
                  d={`M${x(focus)},${y(lead.values[focus])}V${base}`}
                  stroke={INK}
                  strokeOpacity={0.35}
                  strokeDasharray="2 3"
                />
                {series.map(
                  (item) =>
                    item.values[focus] !== null && (
                      <circle
                        key={item.id}
                        cx={x(focus)}
                        cy={y(item.values[focus])}
                        r={4.5}
                        fill="#fff"
                        stroke={item.color}
                        strokeWidth={1.6}
                      />
                    )
                )}
              </g>
            )}
            {points.map(
              (point, index) =>
                index % labelEvery === 0 && (
                  <text
                    key={point.id}
                    x={x(index)}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-muted text-xs"
                  >
                    {point.label}
                  </text>
                )
            )}
          </svg>
        )}
      </div>

      <details className="mt-3 text-sm">
        <summary className="w-max cursor-pointer rounded text-muted hover:text-ink">
          Adatok táblázatban
        </summary>
        <div className="mt-3 max-h-72 overflow-auto">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-normal text-muted">Időszak</th>
                {series.map((item) => (
                  <th
                    key={item.id}
                    className="py-2 pr-4 text-right font-normal text-muted"
                  >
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
