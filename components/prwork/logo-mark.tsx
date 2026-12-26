import Image from 'next/image'
import { cn } from '@/lib/utils'

type LogoMarkProps = {
  size?: number
  className?: string
  glow?: boolean
}

/** Logo PR TEAM fourni par l'utilisateur (public/logo-pr-team.png). */
export function LogoMark({ size = 36, className, glow = false }: LogoMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[29%]',
        glow && 'shadow-[0_20px_46px_-16px_rgba(240,90,26,0.7)]',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src="/logo-pr-team.png"
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-cover"
        priority
      />
    </span>
  )
}
