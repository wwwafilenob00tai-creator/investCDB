import { describe, expect, it } from 'vitest'
import { BUSINESS_DAYS_MONTH, BUSINESS_DAYS_YEAR } from '../src/constants/investment.ts'
import {
  annualizeCdi,
  cdbDailyRate,
  cdiDailyDecimal,
  dailyFromAnnualCdi,
  simulateCdb,
} from '../src/services/calculationService.ts'
import { ANNUAL_IR_RATE, MONTHLY_IR_RATE, incomeTaxRate, iofRate } from '../src/services/tax.ts'

const CDI_DAILY = 0.050788

describe('conversões do CDI', () => {
  it('converte o CDI diário percentual em decimal', () => {
    expect(cdiDailyDecimal(0.050788)).toBeCloseTo(0.00050788, 12)
  })

  it('anualiza o CDI diário em 252 dias úteis', () => {
    expect(annualizeCdi(CDI_DAILY)).toBeCloseTo(13.649989, 4)
  })

  it('converte o CDI anual em diário equivalente', () => {
    expect(dailyFromAnnualCdi(13.65)).toBeCloseTo(0.050788037, 9)
  })

  it('anual → diário → anual preserva o valor original', () => {
    const daily = dailyFromAnnualCdi(13.65)
    expect(annualizeCdi(daily)).toBeCloseTo(13.65, 6)
  })

  it('diário → anual → diário preserva o valor original', () => {
    const roundTrip = dailyFromAnnualCdi(annualizeCdi(CDI_DAILY))
    expect(roundTrip).toBeCloseTo(CDI_DAILY, 10)
  })

  it('calcula a taxa diária do CDB a partir do percentual do CDI', () => {
    expect(cdbDailyRate(CDI_DAILY, 105)).toBeCloseTo(0.000533274, 12)
    expect(cdbDailyRate(CDI_DAILY, 200)).toBeCloseTo(0.00101576, 12)
  })

  it('rejeita CDI anual fora dos limites', () => {
    expect(() => dailyFromAnnualCdi(-0.01)).toThrow(RangeError)
    expect(() => dailyFromAnnualCdi(100.01)).toThrow(RangeError)
    expect(() => annualizeCdi(-0.001)).toThrow(RangeError)
    expect(() => annualizeCdi(0.281)).toThrow(RangeError)
  })
})

describe('simulações de referência', () => {
  const cases = [
    {
      capital: 10_000,
      percent: 105,
      monthlyGross: 112.586762,
      monthlyNet: 87.254741,
      monthlyTax: 25.332022,
      annualGross: 1437.92195,
      annualNet: 1186.285609,
      annualTax: 251.636341,
    },
    {
      capital: 100_000,
      percent: 115,
      monthlyGross: 1233.720466,
      monthlyNet: 956.133361,
      monthlyTax: 277.587105,
      annualGross: 15851.690688,
      annualNet: 13077.644817,
      annualTax: 2774.04587,
    },
    {
      capital: 100_000,
      percent: 150,
      monthlyGross: 1612.06877,
      monthlyNet: 1249.353297,
      monthlyTax: 362.715473,
      annualGross: 21155.608074,
      annualNet: 17453.376661,
      annualTax: 3702.231413,
    },
    {
      capital: 500_000,
      percent: 120,
      monthlyGross: 6438.439797,
      monthlyNet: 4989.790843,
      monthlyTax: 1448.648954,
      annualGross: 82974.956062,
      annualNet: 68454.338751,
      annualTax: 14520.617311,
    },
    {
      capital: 1_000_000,
      percent: 115,
      monthlyGross: 12337.204655,
      monthlyNet: 9561.333608,
      monthlyTax: 2775.871047,
      annualGross: 158516.906876,
      annualNet: 130776.448172,
      annualTax: 27740.458703,
    },
    {
      capital: 1_500_000,
      percent: 115,
      monthlyGross: 18505.806983,
      monthlyNet: 14342.000412,
      monthlyTax: 4163.806571,
      annualGross: 237775.360314,
      annualNet: 196164.672259,
      annualTax: 41610.688055,
    },
  ] as const

  for (const item of cases) {
    it(`R$ ${item.capital.toLocaleString('pt-BR')} a ${item.percent}% do CDI`, () => {
      const result = simulateCdb(item.capital, item.percent, CDI_DAILY)
      expect(result.monthlyGross).toBeCloseTo(item.monthlyGross, 4)
      expect(result.monthlyNet).toBeCloseTo(item.monthlyNet, 4)
      expect(result.monthlyTax).toBeCloseTo(item.monthlyTax, 4)
      expect(result.annualGross).toBeCloseTo(item.annualGross, 4)
      expect(result.annualNet).toBeCloseTo(item.annualNet, 4)
      expect(result.annualTax).toBeCloseTo(item.annualTax, 4)
      expect(result.monthlyIrRate).toBe(0.225)
      expect(result.annualIrRate).toBe(0.175)
      expect(result.iofRate).toBe(0)
    })
  }

  it('aceita percentual personalizado do CDI', () => {
    const result = simulateCdb(25_000, 137, CDI_DAILY)
    expect(Number.isFinite(result.monthlyNet)).toBe(true)
    expect(result.monthlyGross).toBeGreaterThan(0)
    expect(result.annualGross).toBeGreaterThan(result.monthlyGross)
    expect(result.monthlyTax).toBeCloseTo(result.monthlyGross - result.monthlyNet, 8)
  })

  it('respeita as fórmulas de 21 e 252 dias úteis', () => {
    const result = simulateCdb(10_000, 100, CDI_DAILY)
    const dailyRate = cdiDailyDecimal(CDI_DAILY)
    const expectedMonthly = 10_000 * (Math.pow(1 + dailyRate, BUSINESS_DAYS_MONTH) - 1)
    const expectedAnnual = 10_000 * (Math.pow(1 + dailyRate, BUSINESS_DAYS_YEAR) - 1)
    expect(result.monthlyGross).toBeCloseTo(expectedMonthly, 8)
    expect(result.annualGross).toBeCloseTo(expectedAnnual, 8)
  })

  it('aplica IR de 22,5% no mensal e 17,5% no anual apenas sobre o rendimento', () => {
    const result = simulateCdb(10_000, 105, CDI_DAILY)
    expect(result.monthlyNet).toBeCloseTo(result.monthlyGross * (1 - MONTHLY_IR_RATE), 8)
    expect(result.annualNet).toBeCloseTo(result.annualGross * (1 - ANNUAL_IR_RATE), 8)
    expect(MONTHLY_IR_RATE).toBe(0.225)
    expect(ANNUAL_IR_RATE).toBe(0.175)
  })

  it('produz zero legítimo com CDI diário zerado, sem NaN', () => {
    const result = simulateCdb(10_000, 105, 0)
    expect(result.monthlyGross).toBe(0)
    expect(result.monthlyNet).toBe(0)
    expect(result.annualGross).toBe(0)
    expect(result.annualNet).toBe(0)
    expect(Number.isNaN(result.monthlyRate)).toBe(false)
  })
})

describe('limites e entradas inválidas', () => {
  it('aceita os extremos de capital', () => {
    expect(() => simulateCdb(1, 105, CDI_DAILY)).not.toThrow()
    expect(() => simulateCdb(1_500_000, 105, CDI_DAILY)).not.toThrow()
  })

  it('rejeita capital fora dos limites', () => {
    expect(() => simulateCdb(0, 105, CDI_DAILY)).toThrow(RangeError)
    expect(() => simulateCdb(1_500_000.01, 105, CDI_DAILY)).toThrow(RangeError)
    expect(() => simulateCdb(Number.NaN, 105, CDI_DAILY)).toThrow(RangeError)
    expect(() => simulateCdb(Number.POSITIVE_INFINITY, 105, CDI_DAILY)).toThrow(RangeError)
  })

  it('rejeita percentual do CDI inválido', () => {
    expect(() => simulateCdb(10_000, 0, CDI_DAILY)).toThrow(RangeError)
    expect(() => simulateCdb(10_000, 301, CDI_DAILY)).toThrow(RangeError)
  })

  it('rejeita CDI diário inválido', () => {
    expect(() => simulateCdb(10_000, 105, -0.01)).toThrow(RangeError)
    expect(() => simulateCdb(10_000, 105, Number.NaN)).toThrow(RangeError)
  })

  it('mantém finitos todos os campos mesmo no teto dos limites', () => {
    const result = simulateCdb(1_500_000, 300, 0.28)
    for (const value of Object.values(result)) {
      expect(Number.isFinite(value)).toBe(true)
    }
  })
})

describe('tabela regressiva de IR', () => {
  it('aplica 22,5% até 180 dias, 20% até 360, 17,5% até 720 e 15% acima', () => {
    expect(incomeTaxRate(30)).toBe(0.225)
    expect(incomeTaxRate(180)).toBe(0.225)
    expect(incomeTaxRate(181)).toBe(0.2)
    expect(incomeTaxRate(360)).toBe(0.2)
    expect(incomeTaxRate(361)).toBe(0.175)
    expect(incomeTaxRate(720)).toBe(0.175)
    expect(incomeTaxRate(721)).toBe(0.15)
  })

  it('rejeita prazos inválidos', () => {
    expect(() => incomeTaxRate(0)).toThrow(RangeError)
    expect(() => incomeTaxRate(-5)).toThrow(RangeError)
    expect(() => incomeTaxRate(Number.NaN)).toThrow(RangeError)
  })

  it('zera o IOF a partir de 30 dias e rejeita antes disso', () => {
    expect(iofRate(30)).toBe(0)
    expect(iofRate(365)).toBe(0)
    expect(() => iofRate(29)).toThrow(RangeError)
  })
})
