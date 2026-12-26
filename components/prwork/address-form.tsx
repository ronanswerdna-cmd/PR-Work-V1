'use client'

import { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Champ unique : tape une adresse ou une recherche, puis valide. */
export function AddressForm({
  onSubmit,
  placeholder = 'Adresse ou recherche',
  label = 'Rechercher sur le web ou saisir une adresse',
  className,
}: {
  onSubmit: (value: string) => void
  placeholder?: string
  label?: string
  className?: string
}) {
  const [value, setValue] = useState('')
  const ready = value.trim().length > 0

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        const trimmed = value.trim()
        if (!trimmed) return
        onSubmit(trimmed)
        setValue('')
      }}
      className={cn(
        'flex h-14 items-center gap-2 rounded-full border border-foreground/[0.08] bg-surface pl-4 pr-1.5 shadow-[0_14px_30px_-24px_rgba(0,0,0,0.65)] transition-colors focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10',
        className,
      )}
    >
      <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="text"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-foreground outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        aria-label="Valider l’adresse ou la recherche"
        disabled={!ready}
        className="pr-brand flex size-11 shrink-0 items-center justify-center rounded-full text-primary-foreground transition-transform active:scale-95 disabled:bg-none disabled:bg-foreground/[0.08] disabled:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
      >
        <ArrowRight className="size-5" strokeWidth={2.6} aria-hidden="true" />
      </button>
    </form>
  )
}
