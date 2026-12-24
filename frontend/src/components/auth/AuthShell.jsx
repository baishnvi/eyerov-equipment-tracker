import { Layers, Radio, ShieldCheck } from 'lucide-react';
import { Logo } from '../ui/Logo.jsx';

const HIGHLIGHTS = [
  {
    icon: Radio,
    title: 'Live across every tab',
    description:
      'Add equipment, edit a record or change a status and watch every open screen update without a refresh.',
  },
  {
    icon: Layers,
    title: 'One register for the whole fleet',
    description:
      'ROV systems, thrusters, cameras, sonar, tethers and spares kept in a single source of truth.',
  },
  {
    icon: ShieldCheck,
    title: 'Secured for operations',
    description:
      'JWT-protected access keeps the register in the hands of your R&D and dive teams.',
  },
];

export function AuthShell({ children }) {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-[#f3f6f4] lg:grid lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <aside className="auth-contours relative hidden overflow-hidden bg-ink-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-10 xl:p-12">
        <div
          aria-hidden="true"
          className="dot-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 -right-36 h-[520px] w-[520px] rounded-full border border-white/[0.055]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-12 h-[320px] w-[320px] rounded-full border border-white/[0.055]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 bottom-16 h-[150px] w-[150px] rounded-full border border-brand-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 left-0 h-64 w-full opacity-25"
        >
          <svg viewBox="0 0 700 260" fill="none" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M-20 170C80 120 150 196 246 168C342 140 380 84 470 100C548 114 596 166 720 128"
              stroke="#5EEAD4"
              strokeWidth="1.2"
            />
            <path
              d="M-20 198C86 156 162 220 262 190C358 162 400 116 492 130C568 142 614 184 720 156"
              stroke="#99F6E4"
              strokeWidth="1.2"
            />
            <path
              d="M-20 226C96 192 178 242 282 214C378 188 426 152 516 164C588 174 632 204 720 186"
              stroke="#99F6E4"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <div className="relative flex items-center justify-between">
          <Logo />
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-brand-100/70">
            R&amp;D Workspace
          </span>
        </div>

        <div className="relative max-w-[520px] py-10">
          <div className="flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden="true" />
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-200/80">
              Subsea operations platform
            </p>
          </div>

          <h1 className="mt-5 text-[34px] font-bold leading-[1.12] tracking-[-0.04em] text-white xl:text-[42px]">
            Every asset accounted for.
            <br />
            <span className="text-brand-300">Every dive on schedule.</span>
          </h1>

          <p className="mt-5 max-w-[460px] text-[15px] leading-7 text-slate-300/85">
            EyeROV&apos;s equipment register keeps ROV systems, spares and tools mission-ready —
            with every status change synced live across the team.
          </p>

          <div className="mt-9 max-w-[470px] rounded-2xl border border-white/[0.09] bg-white/[0.045] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-200/70">
                Built for dive-day pace
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                Live
              </span>
            </div>

            <ul className="mt-4 space-y-3.5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-brand-200 ring-1 ring-inset ring-white/[0.06]">
                      <Icon size={15} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-400">{item.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {year} EyeROV · R&amp;D Operations</p>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em]">Equipment Tracker v1.0</p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-10 lg:py-8 xl:px-16">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo theme="light" />
          </div>
          <p className="ml-auto hidden text-xs text-slate-400 lg:block">
            R&amp;D Operations · Fleet workspace
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <p className="text-center text-[11px] text-slate-400 lg:text-right">
          Protected by JWT authentication · Live updates by Socket.IO
        </p>
      </main>
    </div>
  );
}
