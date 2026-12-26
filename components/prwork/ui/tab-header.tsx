import type { ReactNode } from 'react'

export function TabTitle({
  title,
  subtitle,
  aside,
}: {
  title: string
  subtitle: string
  aside?: ReactNode
}) {
  return (
    <header className="flex items-end justify-between gap-3 pb-5 pt-2">
      <div className="min-w-0">
        <h1 className="text-balance text-[30px] font-black leading-none tracking-[-0.04em] text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-pretty text-[13px] font-medium leading-snug text-muted-foreground">
          {subtitle}
        </p>
      </div>
      {aside}
    </header>
  )
}

export function SectionLabel({
  children,
  action,
}: {
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-2 px-1.5 pb-2 pt-6">
      <h2 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
        {children}
      </h2>
      {action}
    </div>
  )
}
