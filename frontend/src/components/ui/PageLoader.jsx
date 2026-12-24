import { Loader2 } from 'lucide-react';
import { Logo } from './Logo.jsx';

export function PageLoader({ label = 'Restoring your workspace…' }) {
  return (
    <div className="dot-grid-light flex min-h-screen items-center justify-center bg-[#f3f6f4] px-6">
      <div className="flex flex-col items-center gap-5">
        <Logo theme="light" />
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
          <Loader2 size={16} className="animate-spin text-brand-600" aria-hidden="true" />
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}
