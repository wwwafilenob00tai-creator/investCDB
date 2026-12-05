import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type ControlCardProps = {
  kicker: string
  title: string
  icon: LucideIcon
  children: ReactNode
}

export function ControlCard({ kicker, title, icon: Icon, children }: ControlCardProps) {
  return (
    <article className="glass lift relative overflow-hidden rounded-[28px] p-5 sm:p-6">
      <div className="edge-light" />
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-gain">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">{kicker}</p>
          <h2 className="text-base font-medium text-ink">{title}</h2>
        </div>
      </div>
      {children}
    </article>
  )
}
