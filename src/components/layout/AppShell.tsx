import type { ReactNode } from 'react'
import { Brand } from './Brand.tsx'

type AppShellProps = {
  nav: ReactNode
  action?: ReactNode
  children: ReactNode
}

export function AppShell({ nav, action, children }: AppShellProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1120px] flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.85rem,env(safe-area-inset-top))] sm:px-6 lg:max-w-[1180px] lg:px-8">
      <header className="flex flex-col gap-4 pb-6 sm:pb-8 lg:flex-row lg:items-center lg:justify-between lg:pb-10">
        <Brand />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-1 lg:justify-end">
          {nav}
          {action}
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}
