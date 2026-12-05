import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.ts'

export function useAnimatedNumber(target: number, duration = 420): number {
  const reduce = usePrefersReducedMotion()
  const [value, setValue] = useState(target)
  const valueRef = useRef(target)

  useEffect(() => {
    if (reduce) {
      valueRef.current = target
      return
    }

    const from = valueRef.current
    const delta = target - from
    if (!Number.isFinite(target) || Math.abs(delta) < 0.004) {
      valueRef.current = target
      setValue(target)
      return
    }

    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - progress) ** 3
      const next = from + delta * eased
      valueRef.current = next
      setValue(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, reduce])

  return reduce ? target : value
}
