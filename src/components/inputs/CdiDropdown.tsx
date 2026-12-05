import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { CDI_PRESETS } from '../../constants/investment.ts'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.ts'
import { formatShare } from '../../utils/format.ts'

type CdiDropdownProps = {
  value: number
  onChange: (percent: number) => void
  onCustom: () => void
}

type DropdownPlacement = {
  left: number
  width: number
  top?: number
  bottom?: number
  maxHeight: number
}

/** Altura máxima histórica da lista (equivalente ao max-h-72 original). */
const MAX_LIST_HEIGHT = 288
const GAP = 8
const EDGE_MARGIN = 8

function measurePlacement(trigger: HTMLElement): DropdownPlacement {
  const rect = trigger.getBoundingClientRect()
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const width = Math.min(rect.width, viewportWidth - EDGE_MARGIN * 2)
  const left = Math.min(Math.max(rect.left, EDGE_MARGIN), viewportWidth - width - EDGE_MARGIN)
  const spaceBelow = viewportHeight - rect.bottom - GAP - EDGE_MARGIN
  const spaceAbove = rect.top - GAP - EDGE_MARGIN

  if (spaceBelow < MAX_LIST_HEIGHT && spaceAbove > spaceBelow) {
    return {
      left,
      width,
      bottom: viewportHeight - rect.top + GAP,
      maxHeight: Math.min(MAX_LIST_HEIGHT, Math.max(spaceAbove, 96)),
    }
  }
  return {
    left,
    width,
    top: rect.bottom + GAP,
    maxHeight: Math.min(MAX_LIST_HEIGHT, Math.max(spaceBelow, 96)),
  }
}

export function CdiDropdown({ value, onChange, onCustom }: CdiDropdownProps) {
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  const [placement, setPlacement] = useState<DropdownPlacement | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const reduce = usePrefersReducedMotion()
  const listId = useId()
  const preset = CDI_PRESETS.find((item) => item === value)
  const options = [...CDI_PRESETS.map(String), 'custom']

  function toggle() {
    if (open) {
      setOpen(false)
      return
    }
    const trigger = triggerRef.current
    if (trigger) setPlacement(measurePlacement(trigger))
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    function reposition() {
      const trigger = triggerRef.current
      if (trigger) setPlacement(measurePlacement(trigger))
    }
    reposition()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (rootRef.current?.contains(target) || listRef.current?.contains(target)) return
      setOpen(false)
    }
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function choose(index: number) {
    const option = options[index]
    if (option === 'custom') {
      setOpen(false)
      onCustom()
      return
    }
    if (option) onChange(Number(option))
    setOpen(false)
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) {
        const current = options.indexOf(String(value))
        setCursor(current >= 0 ? current : 0)
        toggle()
        return
      }
      if (event.key === 'ArrowDown') setCursor((current) => Math.min(options.length - 1, current + 1))
      else choose(cursor)
    } else if (event.key === 'ArrowUp' && open) {
      event.preventDefault()
      setCursor((current) => Math.max(0, current - 1))
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        className="focus-ring flex w-full items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-black/20 px-4 py-3 text-left"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={toggle}
        onKeyDown={onKeyDown}
      >
        <span>
          <span className="nums block text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{formatShare(value)}%</span>
          <span className="mt-1 block text-sm text-muted">{preset ? 'Percentual contratado' : 'Percentual personalizado'}</span>
        </span>
        <ChevronDown className={`h-5 w-5 text-gain transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && placement ? (
            <motion.ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label="Percentuais do CDI"
              initial={reduce ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0 : 0.16 }}
              className="glass-strong fixed z-30 overflow-auto rounded-3xl p-2 shadow-2xl"
              style={{
                left: placement.left,
                width: placement.width,
                top: placement.top,
                bottom: placement.bottom,
                maxHeight: placement.maxHeight,
              }}
            >
              {CDI_PRESETS.map((item, index) => {
                const selected = item === value
                return (
                  <li key={item} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      className={`flex min-h-11 w-full items-center justify-between rounded-2xl px-3 text-left text-sm ${cursor === index ? 'bg-white/8' : ''} ${selected ? 'text-gain-strong' : 'text-ink'}`}
                      onMouseEnter={() => setCursor(index)}
                      onClick={() => choose(index)}
                    >
                      <span>{item}% do CDI</span>
                      {selected ? <Check className="h-4 w-4 text-gain" aria-hidden="true" /> : null}
                    </button>
                  </li>
                )
              })}
              <li role="option" aria-selected={!preset}>
                <button
                  type="button"
                  className={`flex min-h-11 w-full items-center justify-between rounded-2xl px-3 text-left text-sm ${cursor === CDI_PRESETS.length ? 'bg-white/8 text-gain-strong' : 'text-ink'}`}
                  onMouseEnter={() => setCursor(CDI_PRESETS.length)}
                  onClick={() => choose(CDI_PRESETS.length)}
                >
                  <span>Percentual personalizado</span>
                  {!preset ? <Check className="h-4 w-4 text-gain" aria-hidden="true" /> : null}
                </button>
              </li>
            </motion.ul>
          ) : null}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
