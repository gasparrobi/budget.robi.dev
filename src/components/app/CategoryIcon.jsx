import {
  BanknotesIcon,
  BoltIcon,
  CakeIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  HeartIcon,
  HomeModernIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  Squares2X2Icon,
  TicketIcon,
  TruckIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';

// Bank files name categories freely, so a few word stems pick the icon.
const ICONS = [
  [/lak[áh]|otthon/i, HomeModernIcon],
  [/vendégl|étterem|kávé/i, CakeIcon],
  [/bevásárl|élelmisz/i, ShoppingCartIcon],
  [/kocsi|autó|üzemanyag|közleked/i, TruckIcon],
  [/száml|rezsi/i, BoltIcon],
  [/elektron/i, DevicePhoneMobileIcon],
  [/ruh/i, ShoppingBagIcon],
  [/szórak|kultúr/i, TicketIcon],
  [/utaz/i, GlobeAltIcon],
  [/egész/i, HeartIcon],
  [/bér|jöved/i, BanknotesIcon],
];

export default function CategoryIcon({ name, color, className }) {
  const Icon = ICONS.find(([words]) => words.test(name))?.[1] ?? Squares2X2Icon;
  return (
    <span className={clsx('disc', className)} aria-hidden="true">
      <Icon className="h-5 w-5" strokeWidth={1.4} style={{ color }} />
    </span>
  );
}
