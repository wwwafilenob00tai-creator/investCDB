import { motion } from 'motion/react'
import type { KeyboardEvent } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.ts'

export type AppPage = 'calculator' | 'settings'

const TABS: { id: AppPage; label: string; hint: string }[] = [
  { id: 'calculator', label: 'Calcular', hint: 'Calcular investimento' },
  { id: 'settings', label: 'Configurar', hint: 'Configurar calculadora' },
]

type TabNavProps = {
  page: AppPage
  onChange: (page: AppPage) => void
}

export function TabNav({ page, onChange }: TabNavProps) {
  const reduce = usePrefersReducedMotion()

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    onChange(page === 'calculator' ? 'settings' : 'calculator')
  }

  return (
    <div
      className="glass flex w-full rounded-full p-1 sm:w-auto"
      role="tablist"
      aria-label="Seções do aplicativo"
      onKeyDown={onKeyDown}
    >
      {TABS.map((tab) => {
        const selected = page === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`aba-${tab.id}`}
            aria-selected={selected}
            aria-controls={`painel-${tab.id}`}
            aria-label={tab.hint}
            className={`focus-ring relative min-h-11 flex-1 rounded-full px-4 py-2 text-sm font-medium sm:min-w-36 ${selected ? 'text-gain-strong' : 'text-muted'}`}
            onClick={() => onChange(tab.id)}
          >
            {selected ? (
              <motion.span
                layoutId="tab-indicator"
                className="absolute inset-0 rounded-full border border-gain/40 bg-gain/15 shadow-[0_0_24px_rgba(62,240,176,0.22)]"
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
              />
            ) : null}
            <span className="relative z-10">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
