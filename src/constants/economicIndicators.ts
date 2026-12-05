import type { EconomicIndicators } from '../types/finance.ts'

/**
 * Parâmetros históricos de referência no início de dezembro de 2026.
 * São valores configuráveis da calculadora, não cotações em tempo real.
 */
export const INDICATOR_NOTE =
  'Parâmetros iniciais de referência no início de dezembro de 2026. Não são indicadores em tempo real.'

export const DEFAULT_INDICATORS: EconomicIndicators = {
  selicAnnual: 13.75,
  cdiDailyPercent: 0.050788,
  ipca: 4.63,
  gdp: 1.9,
  selicReference: '01/12/2026',
  cdiReference: '30/11/2026',
  ipcaReference: 'outubro de 2026',
  gdpReference: 'segundo trimestre de 2026',
}

export const LIMITS = {
  capitalMin: 1,
  capitalMax: 1_500_000,
  cdiShareMin: 1,
  cdiShareMax: 300,
  selicMin: 0,
  selicMax: 40,
  cdiAnnualMin: 0,
  cdiAnnualMax: 100,
  cdiDailyMin: 0,
  cdiDailyMax: 0.28,
  ipcaMin: -10,
  ipcaMax: 50,
  gdpMin: -20,
  gdpMax: 30,
  referenceMin: 2,
  referenceMax: 60,
} as const
