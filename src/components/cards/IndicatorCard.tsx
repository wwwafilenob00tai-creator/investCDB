import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type IndicatorCardProps = {
  icon: LucideIcon
  title: ReactNode
  description: string
  children: ReactNode
}

export function IndicatorCard({ icon: Icon, title, description, children }: IndicatorCardProps) {
  return (
    <article className="glass lift relative flex h-full flex-col overflow-hidden rounded-[28px] p-5 sm:p-6">
      <div className="edge-light" />
      <div className="mb-5 flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-gain/20 bg-gain/10 text-gain">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      <div className="grid gap-4">{children}</div>
    </article>
  )
}
