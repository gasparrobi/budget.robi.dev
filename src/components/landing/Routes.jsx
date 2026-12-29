import { ROUTES } from '../../lib/colors';
import styles from './landing.module.scss';

const [GREEN, BLUE, RED, YELLOW] = ROUTES;

// A rounded route through right-angle corners: each corner is [x, y, radius].
const route = (start, corners, end) => {
  let previous = start;
  const parts = corners.map(([x, y, r], index) => {
    const next = corners[index + 1] ?? end;
    const back = Math.hypot(previous[0] - x, previous[1] - y);
    const on = Math.hypot(next[0] - x, next[1] - y);
    const from = [x + ((previous[0] - x) / back) * r, y + ((previous[1] - y) / back) * r];
    const to = [x + ((next[0] - x) / on) * r, y + ((next[1] - y) / on) * r];
    const sweep =
      (x - previous[0]) * (next[1] - y) - (y - previous[1]) * (next[0] - x) > 0 ? 1 : 0;
    previous = [x, y];
    return `L${from}A${r},${r} 0 0 ${sweep} ${to}`;
  });
  return `M${start}${parts.join('')}L${end}`;
};

// A small sideways step between two vertical stretches.
const shift = ([x, y], [toX, toY], end) =>
  `L${x},${y}C${x},${(y + toY) / 2 + 12} ${toX},${
    (y + toY) / 2 - 12
  } ${toX},${toY}V${end}`;

// Order is the category order, left to right. The bundle keeps the same order, so no line crosses.
const WIDE = {
  viewBox: '0 0 1536 1024',
  width: 25,
  stations: [630, 705, 780],
  limit: 865,
  radius: [13, 22],
  lines: [
    {
      color: GREEN,
      x: 577,
      d: `${route([-900, 272], [[626, 272, 105]], [626, 500])}${shift(
        [626, 515],
        [577, 612],
        865
      )}`,
    },
    {
      color: BLUE,
      x: 772,
      d: `${route([-900, 234], [[681, 234, 113]], [681, 440])}${shift(
        [681, 455],
        [772, 600],
        865
      )}`,
    },
    {
      color: RED,
      x: 969.5,
      d: route(
        [-900, 196],
        [
          [717, 196, 121],
          [717, 525, 100],
          [969.5, 525, 60],
        ],
        [969.5, 865]
      ),
    },
    {
      color: YELLOW,
      x: 1158,
      d: route(
        [-900, 158],
        [
          [754, 158, 144],
          [754, 496, 72],
          [1158, 496, 96],
        ],
        [1158, 865]
      ),
    },
  ],
};

const TALL = {
  viewBox: '0 0 390 430',
  width: 13,
  stations: [250, 300, 350],
  limit: 402,
  radius: [8, 13],
  lines: [
    { color: GREEN, x: 49, d: route([-400, 104], [[49, 104, 34]], [49, 402]) },
    { color: BLUE, x: 146, d: route([-400, 84], [[146, 84, 54]], [146, 402]) },
    { color: RED, x: 244, d: route([-400, 64], [[244, 64, 74]], [244, 402]) },
    { color: YELLOW, x: 341, d: route([-400, 44], [[341, 44, 94]], [341, 402]) },
  ],
};

export default function Routes({ tall = false, className }) {
  const map = tall ? TALL : WIDE;
  const outline = map.width / 5.5;
  return (
    <svg
      viewBox={map.viewBox}
      className={className}
      aria-hidden="true"
      overflow="visible"
    >
      {map.lines.map((line) => (
        <path
          key={line.color}
          d={line.d}
          pathLength={1}
          className={styles.line}
          fill="none"
          stroke={line.color}
          strokeWidth={map.width}
        />
      ))}
      {map.lines.map((line) => (
        <g key={line.x} stroke="#0a0b0f" strokeWidth={outline} fill="#fff">
          {map.stations.map((y) => (
            <circle key={y} cx={line.x} cy={y} r={map.radius[0]} />
          ))}
          <circle cx={line.x} cy={map.limit} r={map.radius[1]} />
          <circle
            cx={line.x}
            cy={map.limit}
            r={map.radius[0]}
            fill={line.color}
            stroke="none"
          />
        </g>
      ))}
    </svg>
  );
}
