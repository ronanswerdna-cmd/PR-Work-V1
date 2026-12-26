export function Snackbar({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pr-snackbar-in pointer-events-none absolute inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom))] z-[70] flex items-center gap-2.5 rounded-2xl border border-foreground/[0.1] bg-surface-3 px-4 py-3 text-[13px] font-semibold text-foreground shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)]"
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
      {message}
    </div>
  )
}
