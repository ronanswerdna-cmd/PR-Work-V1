import type { SocialIcon } from '@/lib/socials'

/** Affiche le logo d'un réseau en monochrome (couleur héritée du parent). */
export function SocialGlyph({ icon, size = 20 }: { icon: SocialIcon; size?: number }) {
  if ('text' in icon) {
    return (
      <span
        aria-hidden="true"
        className="font-black leading-none tracking-[-0.06em]"
        style={{ fontSize: Math.round(size * 0.92) }}
      >
        {icon.text}
      </span>
    )
  }
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
    >
      <path d={icon.path} />
    </svg>
  )
}
