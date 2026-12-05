import { LIMITS } from '../constants/economicIndicators.ts'

const SLIDER_MAX = 1000

export function capitalToSlider(value: number): number {
  const clamped = Math.min(LIMITS.capitalMax, Math.max(LIMITS.capitalMin, value))
  const t = Math.log(clamped / LIMITS.capitalMin) / Math.log(LIMITS.capitalMax / LIMITS.capitalMin)
  return t * SLIDER_MAX
}

export function sliderToCapital(position: number): number {
  const t = Math.min(1, Math.max(0, position / SLIDER_MAX))
  const raw = LIMITS.capitalMin * Math.pow(LIMITS.capitalMax / LIMITS.capitalMin, t)
  if (!Number.isFinite(raw)) return LIMITS.capitalMin
  if (raw >= LIMITS.capitalMax - 1) return LIMITS.capitalMax
  if (raw < 100) return Math.max(LIMITS.capitalMin, Math.round(raw))
  if (raw < 1_000) return Math.round(raw / 5) * 5
  if (raw < 10_000) return Math.round(raw / 50) * 50
  if (raw < 100_000) return Math.round(raw / 100) * 100
  return Math.min(LIMITS.capitalMax, Math.round(raw / 1_000) * 1_000)
}

export function reaisToCents(value: number): number {
  return Math.round(value * 100)
}

export function centsToReais(cents: number): number {
  return cents / 100
}
