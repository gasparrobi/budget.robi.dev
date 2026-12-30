import { createContext, useContext } from 'react';
import {
  AcademicCapIcon,
  BanknotesIcon,
  BoltIcon,
  BookOpenIcon,
  BuildingLibraryIcon,
  CakeIcon,
  DevicePhoneMobileIcon,
  GiftIcon,
  GlobeAltIcon,
  HeartIcon,
  HomeModernIcon,
  MusicalNoteIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SparklesIcon,
  Squares2X2Icon,
  TicketIcon,
  TruckIcon,
  UserGroupIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';

// Bank files name categories freely, so a few word stems pick the icon until the user
// chooses one. The keys are listed in src/lib/categories.js as well.
export const ICONS = {
  home: { icon: HomeModernIcon, label: 'Ház', words: /lak[áh]|otthon/i },
  food: { icon: CakeIcon, label: 'Sütemény', words: /vendégl|étterem|kávé/i },
  cart: { icon: ShoppingCartIcon, label: 'Bevásárlókocsi', words: /bevásárl|élelmisz/i },
  car: { icon: TruckIcon, label: 'Autó', words: /kocsi|autó|üzemanyag|közleked/i },
  bill: { icon: BoltIcon, label: 'Villám', words: /száml|rezsi/i },
  phone: { icon: DevicePhoneMobileIcon, label: 'Telefon', words: /elektron/i },
  bag: { icon: ShoppingBagIcon, label: 'Táska', words: /ruh/i },
  ticket: { icon: TicketIcon, label: 'Jegy', words: /szórak|kultúr/i },
  globe: { icon: GlobeAltIcon, label: 'Földgömb', words: /utaz/i },
  heart: { icon: HeartIcon, label: 'Szív', words: /egész/i },
  money: { icon: BanknotesIcon, label: 'Bankjegy', words: /bér|jöved/i },
  bank: { icon: BuildingLibraryIcon, label: 'Bank' },
  gift: { icon: GiftIcon, label: 'Ajándék', words: /ajándék/i },
  school: { icon: AcademicCapIcon, label: 'Diplomakalap', words: /iskol|oktat/i },
  book: { icon: BookOpenIcon, label: 'Könyv', words: /könyv/i },
  music: { icon: MusicalNoteIcon, label: 'Hangjegy' },
  tools: { icon: WrenchScrewdriverIcon, label: 'Szerszám', words: /háztart|javít/i },
  people: { icon: UserGroupIcon, label: 'Emberek', words: /gyerek|család/i },
  sparkles: { icon: SparklesIcon, label: 'Csillagok', words: /szépség/i },
  other: { icon: Squares2X2Icon, label: 'Négyzetek' },
};

// The icons and colours the user chose, by category.
export const StyleContext = createContext({});

export const iconOf = (name, styles) =>
  styles[name]?.icon ??
  Object.keys(ICONS).find((key) => ICONS[key].words?.test(name)) ??
  'other';

export default function CategoryIcon({ name, color, className }) {
  const { icon: Icon } = ICONS[iconOf(name, useContext(StyleContext))];
  return (
    <span className={clsx('disc', className)} aria-hidden="true">
      <Icon className="h-5 w-5" strokeWidth={1.4} style={{ color }} />
    </span>
  );
}
