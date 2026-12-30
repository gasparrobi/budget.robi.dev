import { useId } from 'react';
import { formatPercent } from '../../lib/format';
import { OTHER, PALETTE } from '../../lib/colors';

const INNER = 60;
const OUTER = 146;
const LIGHT = [PALETTE[2], PALETTE[3], OTHER]; // White text is too faint on these.

const at = (radius, turn) => {
  const angle = turn * Math.PI * 2;
  return `${Math.cos(angle) * radius},${Math.sin(angle) * radius}`;
};

// Every second part reaches further out. The largest part faces left.
// `edgeClass` styles the labels that a cropped ring would cut through.
// It is decorative: the list beside it carries the names and amounts.
export default function Donut({ parts, className, edgeClass }) {
  const hatch = useId().replace(/:/g, '');
  let turn = 0.5 - (parts[0]?.share ?? 0) / 2;
  return (
    <svg viewBox="-160 -160 320 320" className={className} aria-hidden="true">
      <defs>
        <pattern
          id={hatch}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0V7" stroke="#08080c" strokeOpacity="0.16" strokeWidth="1.5" />
        </pattern>
      </defs>
      {parts.map((part, index) => {
        const from = turn;
        const to = turn + Math.min(part.share, 0.9999);
        turn = to;
        const outer = index % 2 ? OUTER + 10 : OUTER;
        const wide = to - from > 0.5 ? 1 : 0;
        const d = `M${at(outer, from)}A${outer},${outer} 0 ${wide} 1 ${at(
          outer,
          to
        )}L${at(INNER, to)}A${INNER},${INNER} 0 ${wide} 0 ${at(INNER, from)}Z`;
        const [x, y] = at((outer + INNER) / 2, (from + to) / 2).split(',');
        return (
          <g key={part.name}>
            <path
              d={d}
              fill={part.color}
              stroke={part.color}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {index === 0 && <path d={d} fill={`url(#${hatch})`} />}
            {part.share >= 0.07 && (
              <text
                x={x}
                y={Number(y) + 5}
                textAnchor="middle"
                className={Number(x) > -5 ? edgeClass : undefined}
                fontSize="15"
                fill={LIGHT.includes(part.color) ? '#08080c' : '#fff'}
              >
                {formatPercent(part.share)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
