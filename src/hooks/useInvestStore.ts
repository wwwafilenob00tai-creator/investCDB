import { useCallback, useEffect, useMemo, useState } from 'react'
import { annualizeCdi } from '../services/financeEngine.ts'
import { readState, safeLocalStorage, writeState } from '../services/storage.ts'
import type { AppState, EconomicIndicators } from '../types/finance.ts'
import { validateIndicators } from '../utils/validation.ts'

export function useInvestStore() {
  const storage = useMemo(() => safeLocalStorage(), [])
  const [state, setState] = useState<AppState>(() => readState(storage))

  useEffect(() => {
    writeState(storage, state)
  }, [storage, state])

  const setCapital = useCallback((capital: number) => {
    setState((current) => ({ ...current, capital }))
  }, [])

  const setCdiPercent = useCallback((cdiPercent: number) => {
    setState((current) => ({ ...current, cdiPercent }))
  }, [])

  const saveIndicators = useCallback((indicators: EconomicIndicators, cdiAnnual: number) => {
    const checked = validateIndicators(indicators, cdiAnnual)
    if (!checked.ok) return checked
    setState((current) => ({ ...current, indicators: checked.value }))
    return { ok: true as const }
  }, [])

  const cdiAnnual = useMemo(
    () => annualizeCdi(state.indicators.cdiDailyPercent),
    [state.indicators.cdiDailyPercent],
  )

  return {
    capital: state.capital,
    cdiPercent: state.cdiPercent,
    indicators: state.indicators,
    cdiAnnual,
    persisted: storage != null,
    setCapital,
    setCdiPercent,
    saveIndicators,
  }
}
