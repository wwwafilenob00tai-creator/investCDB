import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2 } from 'lucide-react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.ts'

type ToastProps = {
  message: string | null
  actionLabel?: string
  onAction?: () => void
}

export function Toast({ message, actionLabel, onAction }: ToastProps) {
  const reduce = usePrefersReducedMotion()

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4">
      <AnimatePresence>
        {message ? (
          <motion.div
            role="status"
            aria-live="polite"
            initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-gain/30 bg-[#06261c]/95 px-4 py-3 text-sm text-gain-strong shadow-[0_16px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-gain" aria-hidden="true" />
            <p className="flex-1">{message}</p>
            {actionLabel && onAction ? (
              <button type="button" className="focus-ring rounded-full bg-gain px-3 py-1.5 text-xs font-semibold text-[#042117]" onClick={onAction}>
                {actionLabel}
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
