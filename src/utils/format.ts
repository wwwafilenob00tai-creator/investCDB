function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} inválido para formatação.`)
  }
}

export function formatBRL(value: number): string {
  assertFinite(value, 'Valor')
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/** Taxa decimal (0,0112) em percentual localizado (1,12%). */
export function formatRate(rate: number, digits = 2): string {
  assertFinite(rate, 'Taxa')
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(rate)
}

/** Pontos percentuais já expressos em escala 100 (13,65 → 13,65%). */
export function formatPoints(value: number, digits = 2): string {
  assertFinite(value, 'Percentual')
  const body = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
  return `${body}%`
}

export function formatShare(value: number): string {
  assertFinite(value, 'Percentual')
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatInputNumber(value: number, maxFraction = 8, minFraction = 0): string {
  assertFinite(value, 'Número')
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: minFraction,
    maximumFractionDigits: maxFraction,
    useGrouping: false,
  }).format(value)
}

export function parseLocaleNumber(raw: string): number {
  const trimmed = raw.trim().replace(/%/g, '').replace(/\s|\u00a0/g, '')
  if (!trimmed) return Number.NaN
  let normalized = trimmed
  if (normalized.includes(',')) {
    normalized = normalized.replace(/\./g, '').replace(',', '.')
  }
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return Number.NaN
  return Number(normalized)
}

export function parseBRL(input: string): number {
  const cleaned = input
    .replace(/\s|\u00a0/g, '')
    .replace(/R\$/gi, '')
    .replace(/\./g, '')
    .replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return Number.NaN
  return Number(cleaned)
}
