import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.ts'

type SplashScreenProps = {
  /** Chamado no início da transição de saída — a tela principal pode montar aqui. */
  onReveal: () => void
  /** Chamado quando a Splash Screen termina e pode ser desmontada. */
  onFinished: () => void
}

const EASE = [0.22, 1, 0.36, 1] as const

// Duração total aproximada de 3s: introdução ~2s, pausa, fade suave ~0.6s.
const HOLD_MS = 2950
const FADE_MS = 600

export function SplashScreen({ onReveal, onFinished }: SplashScreenProps) {
  const reduce = usePrefersReducedMotion()
  const [leaving, setLeaving] = useState(false)
  const revealed = useRef(false)
  const finished = useRef(false)

  const reveal = useCallback(() => {
    if (!revealed.current) {
      revealed.current = true
      onReveal()
    }
  }, [onReveal])

  const finish = useCallback(() => {
    if (!finished.current) {
      finished.current = true
      onFinished()
    }
  }, [onFinished])

  useEffect(() => {
    if (reduce) {
      const revealTimer = window.setTimeout(() => {
        setLeaving(true)
        reveal()
      }, 900)
      const finishTimer = window.setTimeout(finish, 900 + 280)
      return () => {
        window.clearTimeout(revealTimer)
        window.clearTimeout(finishTimer)
      }
    }
    const revealTimer = window.setTimeout(() => {
      setLeaving(true)
      reveal()
    }, HOLD_MS)
    // Garantia: encerra mesmo que o evento de animação não dispare.
    const safetyTimer = window.setTimeout(finish, HOLD_MS + FADE_MS + 250)
    return () => {
      window.clearTimeout(revealTimer)
      window.clearTimeout(safetyTimer)
    }
  }, [reduce, reveal, finish])

  return (
    <motion.div
      className="splash"
      initial={{ opacity: 1 }}
      animate={leaving ? { opacity: 0 } : { opacity: 1 }}
      transition={reduce ? { duration: 0.28, ease: 'easeIn' } : { duration: 0.6, ease: 'easeInOut' }}
      onAnimationComplete={() => {
        if (leaving) finish()
      }}
      role="status"
      aria-label="Invest CDB — Carregando"
    >
      <div className="splash-aurora" aria-hidden="true" />

      <div className="splash-content">
        <div className="splash-icon-wrap">
          <motion.span
            className="splash-glow"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1, ease: EASE, delay: 0.1 }}
          />
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.84 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 0.85, ease: EASE, delay: 0.12 }}
          >
            <svg className="splash-icon" viewBox="0 0 64 64" aria-hidden="true">
              <defs>
                <linearGradient id="splash-bg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#0c1930" />
                  <stop offset="1" stopColor="#05080f" />
                </linearGradient>
                <linearGradient id="splash-line" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#2fdd9c" />
                  <stop offset="1" stopColor="#7dffd3" />
                </linearGradient>
                <radialGradient id="splash-glowg" cx="0.85" cy="0.05" r="0.9">
                  <stop offset="0" stopColor="#3ef0b0" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#3ef0b0" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="64" height="64" rx="14" fill="url(#splash-bg)" />
              <rect width="64" height="64" rx="14" fill="url(#splash-glowg)" />
              <rect x="1.25" y="1.25" width="61.5" height="61.5" rx="13" fill="none" stroke="#3ef0b0" strokeOpacity="0.32" strokeWidth="2.5" />
              <rect x="15" y="33" width="6" height="14" rx="2.2" fill="#7f93ab" />
              <rect x="25.5" y="27.5" width="6" height="19.5" rx="2.2" fill="#9eeed2" />
              <rect x="36" y="22" width="6" height="25" rx="2.2" fill="#3ef0b0" />
              <rect x="46.5" y="16.5" width="6" height="30.5" rx="2.2" fill="#f4fffb" />
              <path d="M13 37.5 26 31 37.5 34 53.5 14.5" stroke="url(#splash-line)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="54.5" cy="13.5" r="3.4" fill="#d9fff2" />
            </svg>
          </motion.div>
        </div>

        <motion.h1
          className="splash-title"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.7, ease: EASE, delay: 0.55 }}
        >
          Invest <span>CDB</span>
        </motion.h1>
      </div>

      <motion.div
        className="splash-signature"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.7, ease: EASE, delay: 1.3 }}
      >
        <p className="splash-signature-label">Tecnologia fornecida por</p>
        <p
          className="luminous-text splash-signature-brand"
          style={{ '--luminous-cycle': '4.4s', '--luminous-hue-cycle': '6.8s', '--luminous-delay': '0.25s' } as CSSProperties}
        >
          VayPed
        </p>
      </motion.div>
    </motion.div>
  )
}
