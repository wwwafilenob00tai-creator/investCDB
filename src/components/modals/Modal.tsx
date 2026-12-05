import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.ts'

type ModalProps = {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, description, onClose, children }: ModalProps) {
  const sheet = useMediaQuery('(max-width: 767px)')
  const reduce = usePrefersReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = `modal-${title.replace(/\s+/g, '-').toLowerCase()}`

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const panel = panelRef.current
    const getFocusable = () =>
      panel
        ? [...panel.querySelectorAll<HTMLElement>('button, input, [href], [tabindex]:not([tabindex="-1"])')].filter(
            (element) => !element.hasAttribute('disabled'),
          )
        : []
    getFocusable()[0]?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const focusable = getFocusable()
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [onClose])

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6"
        role="presentation"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduce ? undefined : { opacity: 0 }}
      >
        <button
          type="button"
          aria-label="Fechar"
          className="absolute inset-0 bg-[#03060c]/75 backdrop-blur-md"
          onClick={onClose}
        />
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? `${titleId}-desc` : undefined}
          initial={reduce ? false : sheet ? { y: '100%' } : { opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? undefined : sheet ? { y: '100%' } : { opacity: 0, y: 12, scale: 0.98 }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 34 }}
          className="glass-strong relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:max-w-lg sm:rounded-[28px] sm:p-6"
        >
          {sheet ? <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/15" aria-hidden="true" /> : null}
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="text-xl font-semibold tracking-tight text-ink">
                {title}
              </h2>
              {description ? (
                <p id={`${titleId}-desc`} className="mt-1 text-sm text-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <button type="button" className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 text-muted" onClick={onClose} aria-label="Fechar janela">
              <X className="h-4 w-4" />
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}
