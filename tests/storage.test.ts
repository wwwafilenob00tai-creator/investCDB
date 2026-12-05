import { describe, expect, it } from 'vitest'
import { DEFAULT_INDICATORS } from '../src/constants/economicIndicators.ts'
import { DEFAULT_CAPITAL, DEFAULT_CDI_PERCENT, STORAGE_KEY } from '../src/constants/investment.ts'
import {
  defaultState,
  normalizeState,
  readState,
  writeState,
  type StorageLike,
} from '../src/services/storage.ts'

function fakeStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  }
}

describe('estado padrão', () => {
  it('usa capital de R$ 10.000 e 105% do CDI', () => {
    const state = defaultState()
    expect(state.capital).toBe(DEFAULT_CAPITAL)
    expect(state.cdiPercent).toBe(DEFAULT_CDI_PERCENT)
  })

  it('carrega os indicadores de referência do projeto', () => {
    const state = defaultState()
    expect(state.indicators.selicAnnual).toBe(13.75)
    expect(state.indicators.cdiDailyPercent).toBe(0.050788)
    expect(state.indicators.ipca).toBe(4.63)
    expect(state.indicators.gdp).toBe(1.9)
    expect(state.indicators.selicReference).toBe('01/12/2026')
    expect(state.indicators.cdiReference).toBe('30/11/2026')
  })

  it('não muta os indicadores padrão', () => {
    const a = defaultState()
    a.indicators.selicAnnual = 99
    const b = defaultState()
    expect(b.indicators.selicAnnual).toBe(13.75)
    expect(a).not.toBe(b)
  })
})

describe('persistência no LocalStorage', () => {
  it('persiste e restaura um estado completo', () => {
    const storage = fakeStorage()
    const state = defaultState()
    state.capital = 250_000
    state.cdiPercent = 120
    state.indicators.cdiDailyPercent = 0.051

    expect(writeState(storage, state)).toBe(true)
    expect(storage.data.has(STORAGE_KEY)).toBe(true)

    const restored = readState(storage)
    expect(restored.capital).toBe(250_000)
    expect(restored.cdiPercent).toBe(120)
    expect(restored.indicators.cdiDailyPercent).toBe(0.051)
  })

  it('retorna o padrão quando não há dados salvos', () => {
    const storage = fakeStorage()
    const state = readState(storage)
    expect(state.capital).toBe(DEFAULT_CAPITAL)
    expect(state.cdiPercent).toBe(DEFAULT_CDI_PERCENT)
  })

  it('retorna o padrão com JSON corrompido', () => {
    const storage = fakeStorage({ [STORAGE_KEY]: '{isso não é json' })
    const state = readState(storage)
    expect(state.capital).toBe(DEFAULT_CAPITAL)
    expect(state.indicators).toEqual(DEFAULT_INDICATORS)
  })

  it('retorna false quando o armazenamento falha', () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
    }
    expect(writeState(storage, defaultState())).toBe(false)
  })

  it('retorna o padrão quando o armazenamento é indisponível', () => {
    expect(readState(null).capital).toBe(DEFAULT_CAPITAL)
  })
})

describe('normalização de estado persistido', () => {
  it('descarta capital fora dos limites', () => {
    const normalized = normalizeState({ capital: 9_999_999, cdiPercent: 105 })
    expect(normalized.capital).toBe(DEFAULT_CAPITAL)
  })

  it('descarta percentual do CDI inválido', () => {
    const normalized = normalizeState({ capital: 10_000, cdiPercent: 500 })
    expect(normalized.cdiPercent).toBe(DEFAULT_CDI_PERCENT)
  })

  it('descarta indicadores inconsistentes e mantém os padrões', () => {
    const normalized = normalizeState({
      capital: 10_000,
      cdiPercent: 105,
      indicators: { ...DEFAULT_INDICATORS, selicAnnual: 99 },
    })
    expect(normalized.indicators.selicAnnual).toBe(13.75)
  })

  it('trata valores de tipos errados como ausentes', () => {
    const normalized = normalizeState({
      capital: 'muito',
      cdiPercent: null,
      indicators: 'não é objeto',
    })
    expect(normalized.capital).toBe(DEFAULT_CAPITAL)
    expect(normalized.cdiPercent).toBe(DEFAULT_CDI_PERCENT)
    expect(normalized.indicators).toEqual(DEFAULT_INDICATORS)
  })

  it('rejeita referências com caracteres de controle', () => {
    const normalized = normalizeState({
      indicators: { ...DEFAULT_INDICATORS, cdiReference: '30/11/\u00002026' },
    })
    expect(normalized.indicators.cdiReference).toBe(DEFAULT_INDICATORS.cdiReference)
  })
})
