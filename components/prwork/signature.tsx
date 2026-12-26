import { APP_AUTHOR } from '@/lib/browser'
import { cn } from '@/lib/utils'

/** Signature de l'application : « Créé par Crypto MG ». */
export function Signature({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'flex items-center justify-center gap-2 text-[11px] font-semibold tracking-wide text-muted-foreground',
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-6 bg-foreground/15" />
      <span>
        Créé par <span className="font-extrabold text-foreground">{APP_AUTHOR}</span>
      </span>
      <span aria-hidden="true" className="h-px w-6 bg-foreground/15" />
    </p>
  )
}
