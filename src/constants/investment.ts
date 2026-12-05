export const BUSINESS_DAYS_YEAR = 252
export const BUSINESS_DAYS_MONTH = 21
export const MONTHLY_CALENDAR_DAYS = 30
export const ANNUAL_CALENDAR_DAYS = 365

export const CDI_PRESETS = [
  80, 90, 95, 100, 102, 105, 108, 110, 112, 115, 118, 120, 125, 130, 140, 150, 180, 200,
] as const

export const DEFAULT_CDI_PERCENT = 105
export const DEFAULT_CAPITAL = 10_000

export const QUICK_AMOUNTS = [
  { label: 'R$ 1 mil', value: 1_000 },
  { label: 'R$ 5 mil', value: 5_000 },
  { label: 'R$ 10 mil', value: 10_000 },
  { label: 'R$ 50 mil', value: 50_000 },
  { label: 'R$ 100 mil', value: 100_000 },
  { label: 'R$ 150 mil', value: 150_000 },
  { label: 'R$ 250 mil', value: 250_000 },
  { label: 'R$ 500 mil', value: 500_000 },
  { label: 'R$ 750 mil', value: 750_000 },
  { label: 'R$ 1 milhão', value: 1_000_000 },
  { label: 'R$ 1,5 milhão', value: 1_500_000 },
] as const

export const STORAGE_KEY = 'invest-cdb:v1'
export const INSTALL_DISMISS_KEY = 'invest-cdb:install-dismissed'
