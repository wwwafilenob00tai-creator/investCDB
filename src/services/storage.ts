import { DEFAULT_INDICATORS, LIMITS } from '../constants/economicIndicators.ts'
import { DEFAULT_CAPITAL, DEFAULT_CDI_PERCENT, STORAGE_KEY } from '../constants/investment.ts'
import type { AppState, EconomicIndicators } from '../types/finance.ts'
import { validateCapital, validateCdiPercent, validateIndicators } from '../utils/validation.ts'
import { annualizeCdi } from './financeEngine.ts'

export type StorageLike = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem?: (key: string) => void
}

export function defaultState(): AppState {
  return {
    capital: DEFAULT_CAPITAL,
    cdiPercent: DEFAULT_CDI_PERCENT,
    indicators: { ...DEFAULT_INDICATORS },
  }
}

export function safeLocalStorage(): StorageLike | null {
  try {
    if (typeof localStorage === 'undefined') return null
    const probe = '__invest_cdb_probe__'
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return localStorage
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function numberOr(value: unknown, fallback: number, validate: (n: number) => boolean): number {
  return typeof value === 'number' && validate(value) ? value : fallback
}

function textOr(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (trimmed.length < LIMITS.referenceMin || trimmed.length > LIMITS.referenceMax) return fallback
  // oxlint-disable-next-line no-control-regex
  if (/[\u0000-\u001F]/.test(trimmed)) return fallback
  return trimmed
}

export function normalizeState(raw: unknown): AppState {
  const base = defaultState()
  if (!isRecord(raw)) return base

  const capital = numberOr(raw.capital, base.capital, (value) => validateCapital(value).ok)
  const cdiPercent = numberOr(raw.cdiPercent, base.cdiPercent, (value) => validateCdiPercent(value).ok)
  const source = isRecord(raw.indicators) ? raw.indicators : {}
  const defaults = base.indicators

  const candidate: EconomicIndicators = {
    selicAnnual: numberOr(source.selicAnnual, defaults.selicAnnual, (value) =>
      value >= LIMITS.selicMin && value <= LIMITS.selicMax,
    ),
    cdiDailyPercent: numberOr(source.cdiDailyPercent, defaults.cdiDailyPercent, (value) =>
      value >= LIMITS.cdiDailyMin && value <= LIMITS.cdiDailyMax,
    ),
    ipca: numberOr(source.ipca, defaults.ipca, (value) => value >= LIMITS.ipcaMin && value <= LIMITS.ipcaMax),
    gdp: numberOr(source.gdp, defaults.gdp, (value) => value >= LIMITS.gdpMin && value <= LIMITS.gdpMax),
    selicReference: textOr(source.selicReference, defaults.selicReference),
    cdiReference: textOr(source.cdiReference, defaults.cdiReference),
    ipcaReference: textOr(source.ipcaReference, defaults.ipcaReference),
    gdpReference: textOr(source.gdpReference, defaults.gdpReference),
  }

  let indicators = defaults
  try {
    const annual = annualizeCdi(candidate.cdiDailyPercent)
    const checked = validateIndicators(candidate, annual)
    if (checked.ok) indicators = checked.value
  } catch {
    indicators = defaults
  }

  return { capital, cdiPercent, indicators }
}

export function readState(storage: StorageLike | null): AppState {
  if (!storage) return defaultState()
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    return normalizeState(JSON.parse(raw) as unknown)
  } catch {
    return defaultState()
  }
}

export function writeState(storage: StorageLike | null, state: AppState): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...state }))
    return true
  } catch {
    return false
  }
}
