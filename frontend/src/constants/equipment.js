import {
  BatteryCharging,
  Bot,
  Cable,
  Camera,
  Fan,
  Gauge,
  Grab,
  Lightbulb,
  Package,
  Radar,
} from 'lucide-react';

export const EQUIPMENT_STATUSES = ['Available', 'In Use', 'Maintenance'];

export const EQUIPMENT_TYPES = [
  'ROV System',
  'Thruster',
  'Camera',
  'Lighting',
  'Sonar',
  'Sensor',
  'Manipulator',
  'Tether & Umbilical',
  'Power Unit',
  'Other',
];

export const STATUS_META = {
  Available: {
    value: 'Available',
    label: 'Available',
    description: 'Ready to deploy on the next mission.',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dotClass: 'bg-emerald-500',
    solidDotClass: 'bg-emerald-500',
    iconTileClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    barClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
  },
  'In Use': {
    value: 'In Use',
    label: 'In Use',
    description: 'Assigned to an active dive or field operation.',
    badgeClass: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    dotClass: 'bg-sky-500',
    solidDotClass: 'bg-sky-500',
    iconTileClass: 'bg-sky-50 text-sky-700 ring-sky-600/10',
    barClass: 'bg-sky-500',
    textClass: 'text-sky-700',
  },
  Maintenance: {
    value: 'Maintenance',
    label: 'Maintenance',
    description: 'Undergoing inspection, repair or scheduled servicing.',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-600/25',
    dotClass: 'bg-amber-500',
    solidDotClass: 'bg-amber-500',
    iconTileClass: 'bg-amber-50 text-amber-700 ring-amber-600/10',
    barClass: 'bg-amber-500',
    textClass: 'text-amber-700',
  },
};

export const TYPE_META = {
  'ROV System': { icon: Bot, tileClass: 'bg-brand-50 text-brand-700' },
  Thruster: { icon: Fan, tileClass: 'bg-sky-50 text-sky-700' },
  Camera: { icon: Camera, tileClass: 'bg-indigo-50 text-indigo-700' },
  Lighting: { icon: Lightbulb, tileClass: 'bg-amber-50 text-amber-700' },
  Sonar: { icon: Radar, tileClass: 'bg-cyan-50 text-cyan-700' },
  Sensor: { icon: Gauge, tileClass: 'bg-emerald-50 text-emerald-700' },
  Manipulator: { icon: Grab, tileClass: 'bg-rose-50 text-rose-700' },
  'Tether & Umbilical': { icon: Cable, tileClass: 'bg-slate-100 text-slate-600' },
  'Power Unit': { icon: BatteryCharging, tileClass: 'bg-violet-50 text-violet-700' },
  Other: { icon: Package, tileClass: 'bg-slate-100 text-slate-600' },
};
