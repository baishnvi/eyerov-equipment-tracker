import { TYPE_META } from '../../constants/equipment.js';
import { cx } from '../../lib/cx.js';

const SIZE_CLASSES = {
  sm: { tile: 'h-8 w-8 rounded-lg', icon: 15 },
  md: { tile: 'h-10 w-10 rounded-[11px]', icon: 18 },
  lg: { tile: 'h-14 w-14 rounded-2xl', icon: 25 },
  xl: { tile: 'h-16 w-16 rounded-[20px]', icon: 28 },
};

export function TypeIcon({ type, size = 'md', className = '' }) {
  const meta = TYPE_META[type] || TYPE_META.Other;
  const Icon = meta.icon;
  const dimensions = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-flex shrink-0 items-center justify-center ring-1 ring-inset ring-black/[0.03]',
        dimensions.tile,
        meta.tileClass,
        className,
      )}
    >
      <Icon size={dimensions.icon} strokeWidth={1.9} />
    </span>
  );
}
