import { BUSINESS_DAYS_MONTH, BUSINESS_DAYS_YEAR, MONTHLY_CALENDAR_DAYS } from '../constants/investment.ts'
import type { CdbSimulation } from '../types/finance.ts'
import { assertCapital, assertCdiDaily, assertCdiPercent, validateCdiAnnual } from '../utils/validation.ts'
import { ANNUAL_IR_RATE, MONTHLY_IR_RATE, iofRate } from './tax.ts'

const ANNUAL_NET_FACTOR = 1 - ANNUAL_IR_RATE
const MONTHLY_NET_FACTOR = 1 - MONTHLY_IR_RATE

export function cdiDailyDecimal(cdiDailyPercent: number): number {
  return cdiDailyPercent / 100
}

/** CDI anualizado a partir da taxa diária percentual, em 252 dias úteis. */
export function annualizeCdi(cdiDailyPercent: number): number {
  assertCdiDaily(cdiDailyPercent)
  const annual = (Math.pow(1 + cdiDailyDecimal(cdiDailyPercent), BUSINESS_DAYS_YEAR) - 1) * 100
  if (!Number.isFinite(annual)) {
    throw new RangeError('Não foi possível anualizar o CDI informado.')
  }
  return annual
}

/** Taxa diária percentual equivalente a um CDI anual. */
export function dailyFromAnnualCdi(cdiAnnualPercent: number): number {
  const check = validateCdiAnnual(cdiAnnualPercent)
  if (!check.ok) throw new RangeError(check.message)
  const decimal = Math.pow(1 + cdiAnnualPercent / 100, 1 / BUSINESS_DAYS_YEAR) - 1
  const dailyPercent = decimal * 100
  if (!Number.isFinite(dailyPercent)) {
    throw new RangeError('Não foi possível converter o CDI anual para a taxa diária.')
  }
  assertCdiDaily(dailyPercent)
  return dailyPercent
}

export function cdbDailyRate(cdiDailyPercent: number, cdiPercent: number): number {
  assertCdiDaily(cdiDailyPercent)
  assertCdiPercent(cdiPercent)
  return cdiDailyDecimal(cdiDailyPercent) * (cdiPercent / 100)
}

function ensureFinite(result: CdbSimulation): CdbSimulation {
  for (const value of Object.values(result)) {
    if (!Number.isFinite(value)) {
      throw new Error('A simulação produziu um resultado numérico inválido.')
    }
  }
  return result
}

/**
 * Simula um CDB pós-fixado indexado exclusivamente ao CDI.
 * A precisão integral é preservada; o arredondamento fica na formatação.
 */
export function simulateCdb(capital: number, cdiPercent: number, cdiDailyPercent: number): CdbSimulation {
  assertCapital(capital)
  const dailyRate = cdbDailyRate(cdiDailyPercent, cdiPercent)
  const monthlyRate = Math.pow(1 + dailyRate, BUSINESS_DAYS_MONTH) - 1
  const annualRate = Math.pow(1 + dailyRate, BUSINESS_DAYS_YEAR) - 1
  const monthlyGross = capital * monthlyRate
  const annualGross = capital * annualRate
  const monthlyNet = monthlyGross * MONTHLY_NET_FACTOR
  const annualNet = annualGross * ANNUAL_NET_FACTOR

  return ensureFinite({
    dailyRate,
    monthlyRate,
    annualRate,
    monthlyGross,
    monthlyNet,
    monthlyTax: monthlyGross - monthlyNet,
    annualGross,
    annualNet,
    annualTax: annualGross - annualNet,
    monthlyIrRate: MONTHLY_IR_RATE,
    annualIrRate: ANNUAL_IR_RATE,
    iofRate: iofRate(MONTHLY_CALENDAR_DAYS),
  })
}
