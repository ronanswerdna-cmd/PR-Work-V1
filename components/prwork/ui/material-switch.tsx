'use client'

import { cn } from '@/lib/utils'

export function SwitchVisual({
  checked,
  className,
}: {
  checked: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full transition-colors duration-200',
        checked ? 'bg-primary' : 'bg-foreground/[0.13]',
        className,
      )}
    >
      <span
        className={cn(
          'absolute rounded-full transition-all duration-200 ease-[cubic-bezier(.2,.8,.2,1)]',
          checked
            ? 'left-6 size-6 bg-white shadow-[0_1px_3px_rgba(18,18,18,0.28)]'
            : 'left-2 size-4 bg-muted-foreground',
        )}
      />
    </span>
  )
}

type MaterialSwitchProps = {
  checked: boolean
  onChange: (next: boolean) => void
  label?: string
  labelledBy?: string
  className?: string
}

export function MaterialSwitch({
  checked,
  onChange,
  label,
  labelledBy,
  className,
}: MaterialSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!checked)}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full p-0.5 transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25',
        className,
      )}
    >
      <SwitchVisual checked={checked} />
    </button>
  )
}
