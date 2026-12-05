import { ANNUAL_CALENDAR_DAYS, MONTHLY_CALENDAR_DAYS } from '../constants/investment.ts'

/** Alíquotas da tabela regressiva tradicional de IR sobre rendimentos de CDB. */
export const IR_UP_TO_180 = 0.225
export const IR_UP_TO_360 = 0.2
export const IR_UP_TO_720 = 0.175
export const IR_ABOVE_720 = 0.15

/**
 * A simulação mensal usa a faixa de até 180 dias.
 * A simulação anual usa 17,5%, conforme a regra de produto deste aplicativo,
 * e não a alíquota de 20% que a tabela atribuiria a exatos 365 dias.
 */
export const MONTHLY_IR_RATE = IR_UP_TO_180
export const ANNUAL_IR_RATE = IR_UP_TO_720

export function incomeTaxRate(calendarDays: number): number {
  if (!Number.isFinite(calendarDays) || calendarDays <= 0) {
    throw new RangeError('Prazo inválido para a tabela de Imposto de Renda.')
  }
  if (calendarDays <= 180) return IR_UP_TO_180
  if (calendarDays <= 360) return IR_UP_TO_360
  if (calendarDays <= 720) return IR_UP_TO_720
  return IR_ABOVE_720
}

export function incomeTaxAmount(yieldAmount: number, calendarDays: number): number {
  if (!Number.isFinite(yieldAmount) || yieldAmount < 0) {
    throw new RangeError('O imposto incide apenas sobre um rendimento válido.')
  }
  return yieldAmount * incomeTaxRate(calendarDays)
}

/** IOF zerado: os prazos simulados são iguais ou superiores a 30 dias. */
export function iofRate(calendarDays: number): number {
  if (!Number.isFinite(calendarDays) || calendarDays < 30) {
    throw new RangeError('Esta simulação não aplica IOF antes de 30 dias.')
  }
  return 0
}

export function simulationTaxRates(): {
  monthlyDays: number
  annualDays: number
  monthlyIr: number
  annualIr: number
  iof: number
} {
  return {
    monthlyDays: MONTHLY_CALENDAR_DAYS,
    annualDays: ANNUAL_CALENDAR_DAYS,
    monthlyIr: MONTHLY_IR_RATE,
    annualIr: ANNUAL_IR_RATE,
    iof: iofRate(MONTHLY_CALENDAR_DAYS),
  }
}
