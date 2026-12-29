import clsx from 'clsx';
import { ROUTES } from '../../lib/colors';
import { DEMO_EXAMPLES } from '../../lib/demo';
import { formatFt } from '../../lib/format';
import styles from './landing.module.scss';

const EXAMPLES = Object.values(DEMO_EXAMPLES);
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
  size: [1536, 1024],
  width: 25,
  stations: [630, 705, 780],
  limit: 865,
  radius: [13, 22],
  leftward: [],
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
  size: [390, 430],
  width: 13,
  stations: [250, 300, 350],
  limit: 402,
  radius: [8, 13],
  // There is no room to the right of these lines on a phone.
  leftward: [2, 3],
  lines: [
    { color: GREEN, x: 49, d: route([-400, 104], [[49, 104, 34]], [49, 402]) },
    { color: BLUE, x: 146, d: route([-400, 84], [[146, 84, 54]], [146, 402]) },
    { color: RED, x: 244, d: route([-400, 64], [[244, 64, 74]], [244, 402]) },
    { color: YELLOW, x: 341, d: route([-400, 44], [[341, 44, 94]], [341, 402]) },
  ],
};

const MIDDLE = {
  size: [768, 420],
  width: 18,
  stations: [235, 290, 345],
  limit: 400,
  radius: [10, 16],
  leftward: [3],
  lines: [
    { color: GREEN, x: 96, d: route([-800, 128], [[96, 128, 50]], [96, 400]) },
    { color: BLUE, x: 288, d: route([-800, 100], [[288, 100, 78]], [288, 400]) },
    { color: RED, x: 480, d: route([-800, 72], [[480, 72, 106]], [480, 400]) },
    { color: YELLOW, x: 672, d: route([-800, 44], [[672, 44, 134]], [672, 400]) },
  ],
};

const MAPS = { wide: WIDE, middle: MIDDLE, tall: TALL };

// Pointing at a line follows it: the other lines step back. A tap or the keyboard
// switches the same state on and off, because there is no pointer to leave the line.
export const followProps = (index, followed, onFollow) => ({
  onPointerEnter: (event) => event.pointerType === 'mouse' && onFollow(index),
  onPointerLeave: (event) => event.pointerType === 'mouse' && onFollow(null),
  onPointerDown: (event) => {
    event.currentTarget.dataset.pointer = event.pointerType;
  },
  onClick: (event) => {
    const { dataset } = event.currentTarget;
    if (dataset.pointer !== 'mouse') onFollow(followed === index ? null : index);
    delete dataset.pointer;
  },
});

export default function Routes({ size, followed, onFollow }) {
  const map = MAPS[size];
  const outline = map.width / 5.5;
  const [width, height] = map.size;
  return (
    <div className={styles[size]} aria-hidden="true">
      <svg viewBox={`0 0 ${width} ${height}`} overflow="visible">
        {map.lines.map((line, index) => (
          <g
            key={line.color}
            className={clsx(
              styles.route,
              followed === index && styles.followed,
              followed !== null && followed !== index && styles.receded
            )}
            style={{ '--order': index, '--route': line.color }}
            {...followProps(index, followed, onFollow)}
          >
            <path
              d={line.d}
              pathLength={1}
              className={styles.line}
              fill="none"
              stroke={line.color}
              strokeWidth={map.width}
            />
            <g stroke="#0a0b0f" strokeWidth={outline} fill="#fff">
              {map.stations.map((y, station) => (
                <circle
                  key={y}
                  cx={line.x}
                  cy={y}
                  r={map.radius[0]}
                  className={styles.station}
                  style={{ '--station': station }}
                />
              ))}
              <circle cx={line.x} cy={map.limit} r={map.radius[1]} />
            </g>
            <circle
              cx={line.x}
              cy={map.limit}
              r={map.radius[0]}
              fill={line.color}
              className={styles.arrival}
            />
          </g>
        ))}
      </svg>
      {/* On a followed line each station opens into an example purchase. */}
      {map.lines.map((line, index) =>
        EXAMPLES[index].map(([partner, amount], station) => (
          <p
            key={partner}
            className={clsx(
              styles.purchase,
              map.leftward.includes(index) && styles.leftward,
              followed === index && styles.opened
            )}
            style={{
              '--x': `${(line.x / width) * 100}%`,
              '--y': `${(map.stations[station] / height) * 100}%`,
              '--route': line.color,
              '--station': station,
            }}
          >
            <span />
            {partner} <b>{formatFt(amount)}</b>
          </p>
        ))
      )}
    </div>
  );
}
