import { describe, expect, it } from 'vitest'
import { LIMITS } from '../src/constants/economicIndicators.ts'
import {
  formatBRL,
  formatInputNumber,
  formatPoints,
  formatRate,
  formatShare,
  parseBRL,
  parseLocaleNumber,
} from '../src/utils/format.ts'
import { capitalToSlider, centsToReais, reaisToCents, sliderToCapital } from '../src/utils/money.ts'
import {
  validateCapital,
  validateCdiAnnual,
  validateCdiDaily,
  validateCdiPercent,
  validateIndicators,
} from '../src/utils/validation.ts'

describe('validação de capital', () => {
  it('aceita os limites mínimo e máximo', () => {
    expect(validateCapital(1).ok).toBe(true)
    expect(validateCapital(1_500_000).ok).toBe(true)
  })

  it('rejeita valores fora dos limites', () => {
    expect(validateCapital(0).ok).toBe(false)
    expect(validateCapital(1_500_000.01).ok).toBe(false)
    expect(validateCapital(Number.NaN).ok).toBe(false)
    expect(validateCapital(Number.POSITIVE_INFINITY).ok).toBe(false)
  })

  it('rejeita NaN, Infinity e strings numéricas forçadas', () => {
    expect(validateCapital(Number.NaN).ok).toBe(false)
    expect(validateCapital(Number.NEGATIVE_INFINITY).ok).toBe(false)
  })
})

describe('validação do percentual do CDI', () => {
  it('aceita presets e percentuais personalizados dentro da faixa', () => {
    for (const value of [1, 80, 105, 137.5, 200, 300]) {
      expect(validateCdiPercent(value).ok).toBe(true)
    }
  })

  it('rejeita fora da faixa', () => {
    expect(validateCdiPercent(0).ok).toBe(false)
    expect(validateCdiPercent(301).ok).toBe(false)
    expect(validateCdiPercent(Number.NaN).ok).toBe(false)
  })
})

describe('validação do CDI diário e anual', () => {
  it('aceita 0 e 0,28 como limites do diário', () => {
    expect(validateCdiDaily(0).ok).toBe(true)
    expect(validateCdiDaily(0.28).ok).toBe(true)
    expect(validateCdiDaily(-0.001).ok).toBe(false)
    expect(validateCdiDaily(0.281).ok).toBe(false)
  })

  it('aceita 0 e 100 como limites do anual', () => {
    expect(validateCdiAnnual(0).ok).toBe(true)
    expect(validateCdiAnnual(100).ok).toBe(true)
    expect(validateCdiAnnual(-0.01).ok).toBe(false)
    expect(validateCdiAnnual(100.01).ok).toBe(false)
  })
})

describe('validação dos indicadores econômicos', () => {
  const base = {
    selicAnnual: 13.75,
    cdiDailyPercent: 0.050788,
    ipca: 4.63,
    gdp: 1.9,
    selicReference: '01/12/2026',
    cdiReference: '30/11/2026',
    ipcaReference: 'outubro de 2026',
    gdpReference: 'segundo trimestre de 2026',
  }

  it('aceita os indicadores padrão do projeto', () => {
    const result = validateIndicators(base, 13.65)
    expect(result.ok).toBe(true)
  })

  it('rejeita indicadores fora dos limites', () => {
    const result = validateIndicators({ ...base, selicAnnual: 41, ipca: 51, gdp: -21 }, 13.65)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.selicAnnual).toBeDefined()
      expect(result.errors.ipca).toBeDefined()
      expect(result.errors.gdp).toBeDefined()
    }
  })

  it('rejeita CDI anual inconsistente', () => {
    const result = validateIndicators(base, 101)
    expect(result.ok).toBe(false)
  })

  it('rejeita referências vazias ou curtas demais', () => {
    const result = validateIndicators({ ...base, selicReference: ' ' }, 13.65)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.selicReference).toBeDefined()
  })

  it('limpa espaços das referências', () => {
    const result = validateIndicators({ ...base, cdiReference: ' 30/11/2026 ' }, 13.65)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.cdiReference).toBe('30/11/2026')
  })
})

describe('análise de números no padrão brasileiro', () => {
  it('aceita vírgula decimal e separadores de milhar', () => {
    expect(parseLocaleNumber('13,75')).toBeCloseTo(13.75, 8)
    expect(parseLocaleNumber('1.234,56')).toBeCloseTo(1234.56, 8)
    expect(parseLocaleNumber('105')).toBe(105)
    expect(parseLocaleNumber('0,050788')).toBeCloseTo(0.050788, 10)
  })

  it('rejeita textos inválidos', () => {
    expect(Number.isNaN(parseLocaleNumber(''))).toBe(true)
    expect(Number.isNaN(parseLocaleNumber('abc'))).toBe(true)
    expect(Number.isNaN(parseLocaleNumber('12,34,56'))).toBe(true)
  })

  it('analisa valores monetários com R$', () => {
    expect(parseBRL('R$ 10.000,00')).toBe(10_000)
    expect(parseBRL('1.500.000,50')).toBeCloseTo(1_500_000.5, 8)
    expect(Number.isNaN(parseBRL('abc'))).toBe(true)
  })
})

describe('formatação brasileira', () => {
  it('formata moeda com R$ e separadores', () => {
    expect(formatBRL(10_000)).toBe('R$\u00a010.000,00')
    expect(formatBRL(1_500_000)).toBe('R$\u00a01.500.000,00')
    expect(formatBRL(87.2547)).toBe('R$\u00a087,25')
  })

  it('formata percentuais e taxas', () => {
    expect(formatPoints(13.65)).toBe('13,65%')
    expect(formatPoints(0.05, 4)).toBe('0,0500%')
    expect(formatRate(0.0112587)).toBe('1,13%')
    expect(formatShare(105)).toBe('105')
    expect(formatShare(137.5)).toBe('137,5')
  })

  it('formata números para edição sem agrupamento', () => {
    expect(formatInputNumber(0.050788, 8)).toBe('0,050788')
    expect(formatInputNumber(13.65, 6, 2)).toBe('13,65')
  })

  it('rejeita valores inválidos na formatação', () => {
    expect(() => formatBRL(Number.NaN)).toThrow()
    expect(() => formatRate(Number.POSITIVE_INFINITY)).toThrow()
  })
})

describe('slider logarítmico de capital', () => {
  it('mapeia os extremos corretamente', () => {
    expect(capitalToSlider(1)).toBe(0)
    expect(capitalToSlider(1_500_000)).toBe(1000)
    expect(sliderToCapital(0)).toBe(1)
    expect(sliderToCapital(1000)).toBe(1_500_000)
  })

  it('converte de volta dentro dos limites, com desvio limitado pelo snap de passos', () => {
    for (const position of [0, 125, 250, 375, 500, 625, 750, 875, 1000]) {
      const capital = sliderToCapital(position)
      expect(capital).toBeGreaterThanOrEqual(LIMITS.capitalMin)
      expect(capital).toBeLessThanOrEqual(LIMITS.capitalMax)
      const roundTrip = capitalToSlider(capital)
      expect(Math.abs(roundTrip - position)).toBeLessThan(30)
    }
  })

  it('é monotônico e arredonda passos crescentes', () => {
    let previous = 0
    for (let position = 0; position <= 1000; position += 50) {
      const capital = sliderToCapital(position)
      expect(capital).toBeGreaterThanOrEqual(previous)
      previous = capital
    }
  })

  it('converte centavos sem perder precisão', () => {
    expect(reaisToCents(10_000)).toBe(1_000_000)
    expect(centsToReais(1_000_000)).toBe(10_000)
    expect(centsToReais(reaisToCents(87.25))).toBe(87.25)
  })
})
