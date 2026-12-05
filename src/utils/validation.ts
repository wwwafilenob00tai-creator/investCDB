import { LIMITS } from '../constants/economicIndicators.ts'
import type { EconomicIndicators, FieldResult, IndicatorErrors } from '../types/finance.ts'

function finite(value: number): boolean {
  return Number.isFinite(value)
}

export function validateCapital(value: number): FieldResult<number> {
  if (!finite(value)) {
    return { ok: false, message: 'Informe um valor monetário válido.' }
  }
  if (value < LIMITS.capitalMin) {
    return { ok: false, message: 'O valor mínimo é R$ 1,00.' }
  }
  if (value > LIMITS.capitalMax) {
    return { ok: false, message: 'O valor máximo é R$ 1.500.000,00.' }
  }
  return { ok: true, value }
}

export function validateCdiPercent(value: number): FieldResult<number> {
  if (!finite(value)) {
    return { ok: false, message: 'Informe um percentual válido.' }
  }
  if (value < LIMITS.cdiShareMin || value > LIMITS.cdiShareMax) {
    return {
      ok: false,
      message: `Use um percentual entre ${LIMITS.cdiShareMin}% e ${LIMITS.cdiShareMax}% do CDI.`,
    }
  }
  return { ok: true, value }
}

export function validateCdiDaily(value: number): FieldResult<number> {
  if (!finite(value)) {
    return { ok: false, message: 'Informe um CDI diário válido.' }
  }
  if (value < LIMITS.cdiDailyMin || value > LIMITS.cdiDailyMax) {
    return { ok: false, message: 'O CDI diário deve ficar entre 0% e 0,28%.' }
  }
  return { ok: true, value }
}

export function validateCdiAnnual(value: number): FieldResult<number> {
  if (!finite(value)) {
    return { ok: false, message: 'Informe um CDI anual válido.' }
  }
  if (value < LIMITS.cdiAnnualMin || value > LIMITS.cdiAnnualMax + 1e-6) {
    return { ok: false, message: 'O CDI anual deve ficar entre 0% e 100%.' }
  }
  return { ok: true, value }
}

function validateReference(value: string, label: string): FieldResult<string> {
  const trimmed = value.trim()
  if (trimmed.length < LIMITS.referenceMin || trimmed.length > LIMITS.referenceMax) {
    return { ok: false, message: `Informe a referência de ${label}.` }
  }
  // oxlint-disable-next-line no-control-regex
  if (/[\u0000-\u001F]/.test(trimmed)) {
    return { ok: false, message: `A referência de ${label} contém caracteres inválidos.` }
  }
  return { ok: true, value: trimmed }
}

function range(
  value: number,
  min: number,
  max: number,
  message: string,
): string | undefined {
  if (!finite(value) || value < min || value > max) return message
  return undefined
}

export function validateIndicators(
  input: EconomicIndicators,
  cdiAnnual?: number,
): { ok: true; value: EconomicIndicators } | { ok: false; errors: IndicatorErrors } {
  const errors: IndicatorErrors = {}
  const selic = range(input.selicAnnual, LIMITS.selicMin, LIMITS.selicMax, 'A Selic deve ficar entre 0% e 40%.')
  const daily = range(
    input.cdiDailyPercent,
    LIMITS.cdiDailyMin,
    LIMITS.cdiDailyMax,
    'O CDI diário deve ficar entre 0% e 0,28%.',
  )
  const ipca = range(input.ipca, LIMITS.ipcaMin, LIMITS.ipcaMax, 'O IPCA deve ficar entre -10% e 50%.')
  const gdp = range(input.gdp, LIMITS.gdpMin, LIMITS.gdpMax, 'O PIB deve ficar entre -20% e 30%.')
  if (selic) errors.selicAnnual = selic
  if (daily) errors.cdiDailyPercent = daily
  if (ipca) errors.ipca = ipca
  if (gdp) errors.gdp = gdp
  if (cdiAnnual !== undefined) {
    const annual = validateCdiAnnual(cdiAnnual)
    if (!annual.ok) errors.cdiAnnual = annual.message
  }

  const references = [
    ['selicReference', input.selicReference, 'Selic'],
    ['cdiReference', input.cdiReference, 'CDI'],
    ['ipcaReference', input.ipcaReference, 'IPCA'],
    ['gdpReference', input.gdpReference, 'PIB'],
  ] as const

  const cleaned = { ...input }
  for (const [key, raw, label] of references) {
    const result = validateReference(raw, label)
    if (!result.ok) errors[key] = result.message
    else cleaned[key] = result.value
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, value: cleaned }
}

export function assertCapital(value: number): void {
  const result = validateCapital(value)
  if (!result.ok) throw new RangeError(result.message)
}

export function assertCdiPercent(value: number): void {
  const result = validateCdiPercent(value)
  if (!result.ok) throw new RangeError(result.message)
}

export function assertCdiDaily(value: number): void {
  const result = validateCdiDaily(value)
  if (!result.ok) throw new RangeError(result.message)
}
