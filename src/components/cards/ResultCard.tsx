import type { LucideIcon } from 'lucide-react'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber.ts'
import { formatBRL, formatPoints, formatRate } from '../../utils/format.ts'

type ResultCardProps = {
  title: string
  icon: LucideIcon
  net: number
  gross: number
  rate: number
  tax: number
  irRate: number
  periodLabel: string
}

function Money({ value, className }: { value: number; className?: string }) {
  const animated = useAnimatedNumber(value)
  return <span className={className}>{formatBRL(animated)}</span>
}

export function ResultCard({ title, icon: Icon, net, gross, rate, tax, irRate, periodLabel }: ResultCardProps) {
  const rows = [
    { label: 'Rendimento bruto', value: <Money value={gross} className="nums" /> },
    { label: `Rentabilidade ${periodLabel}`, value: <span className="nums">{formatRate(rate)}</span> },
    { label: `Imposto de Renda · ${formatPoints(irRate * 100, 1)}`, value: <Money value={tax} className="nums" /> },
  ]

  return (
    <article className="result-card lift relative overflow-hidden rounded-[28px] p-5 sm:p-7">
      <div className="edge-light" />
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border border-gain/25 bg-gain/10 text-gain">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className="text-sm font-medium tracking-wide text-muted uppercase">{title}</h2>
      </div>
      <p className="nums mt-6 text-[clamp(2rem,4.6vw,3.35rem)] leading-none font-semibold text-gain" aria-live="polite">
        <Money value={net} />
      </p>
      <p className="mt-2 text-sm text-muted">Líquido estimado</p>
      <dl className="mt-6 space-y-3 border-t border-white/10 pt-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 text-sm">
            <dt className="text-muted">{row.label}</dt>
            <dd className="text-right font-medium text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
