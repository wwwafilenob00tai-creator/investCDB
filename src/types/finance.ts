export type EconomicIndicators = {
  selicAnnual: number
  cdiDailyPercent: number
  ipca: number
  gdp: number
  selicReference: string
  cdiReference: string
  ipcaReference: string
  gdpReference: string
}

export type AppState = {
  capital: number
  cdiPercent: number
  indicators: EconomicIndicators
}

export type CdbSimulation = {
  dailyRate: number
  monthlyRate: number
  annualRate: number
  monthlyGross: number
  monthlyNet: number
  monthlyTax: number
  annualGross: number
  annualNet: number
  annualTax: number
  monthlyIrRate: number
  annualIrRate: number
  iofRate: number
}

export type FieldResult<T> = { ok: true; value: T } | { ok: false; message: string }

export type IndicatorErrors = Partial<Record<keyof EconomicIndicators | 'cdiAnnual', string>>
