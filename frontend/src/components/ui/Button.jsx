import { Loader2 } from 'lucide-react';
import { buttonClassName } from './buttonStyles.js';

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  loadingLabel,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={buttonClassName({ variant, size, className })}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} strokeWidth={2.4} className="animate-spin" aria-hidden="true" />
      ) : null}
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
