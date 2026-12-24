export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        {eyebrow ? (
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-700">
              {eyebrow}
            </p>
          </div>
        ) : null}

        <h1 className="mt-2.5 text-[28px] font-bold leading-[1.15] tracking-[-0.035em] text-ink-950 sm:text-[34px]">
          {title}
        </h1>

        {description ? (
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">{description}</p>
        ) : null}
      </div>

      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{action}</div> : null}
    </header>
  );
}
