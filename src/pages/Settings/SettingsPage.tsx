import { Activity, Landmark, LineChart, Percent } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { DEFAULT_INDICATORS, INDICATOR_NOTE } from '../../constants/economicIndicators.ts'
import { IndicatorCard } from '../../components/cards/IndicatorCard.tsx'
import { LuminousText } from '../../components/text/LuminousText.tsx'
import { TextField } from '../../components/inputs/TextField.tsx'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.ts'
import { annualizeCdi, dailyFromAnnualCdi } from '../../services/calculationService.ts'
import type { EconomicIndicators, IndicatorErrors } from '../../types/finance.ts'
import { formatInputNumber, parseLocaleNumber } from '../../utils/format.ts'
import { validateIndicators } from '../../utils/validation.ts'

type SettingsPageProps = {
  indicators: EconomicIndicators
  onSave: (indicators: EconomicIndicators, cdiAnnual: number) => { ok: true } | { ok: false; errors: IndicatorErrors }
}

type Draft = {
  selicAnnual: string
  cdiDaily: string
  cdiAnnual: string
  ipca: string
  gdp: string
  selicReference: string
  cdiReference: string
  ipcaReference: string
  gdpReference: string
  anchor: 'daily' | 'annual'
}

function toDraft(indicators: EconomicIndicators): Draft {
  return {
    selicAnnual: formatInputNumber(indicators.selicAnnual, 2, 2),
    cdiDaily: formatInputNumber(indicators.cdiDailyPercent, 8),
    cdiAnnual: formatInputNumber(annualizeCdi(indicators.cdiDailyPercent), 6, 2),
    ipca: formatInputNumber(indicators.ipca, 2, 2),
    gdp: formatInputNumber(indicators.gdp, 2, 2),
    selicReference: indicators.selicReference,
    cdiReference: indicators.cdiReference,
    ipcaReference: indicators.ipcaReference,
    gdpReference: indicators.gdpReference,
    anchor: 'daily',
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Não foi possível converter o CDI.'
}

/**
 * Compara um valor em edição com o valor salvo pela equivalência de exibição
 * do campo: ambos formatados com o mesmo número de casas decimais. Assim,
 * diferenças de digitação sem efeito (ex.: "13,38" vs "13,380") não acionam o
 * painel, e valores inválidos são tratados como alteração.
 */
function matchesSaved(raw: string, saved: number, maxFraction: number, minFraction: number): boolean {
  const parsed = parseLocaleNumber(raw)
  if (!Number.isFinite(parsed)) return false
  return (
    formatInputNumber(parsed, maxFraction, minFraction) ===
    formatInputNumber(saved, maxFraction, minFraction)
  )
}

/**
 * Detecta alterações não salvas comparando o formulário com a última
 * configuração salva. No par CDI diário/anual, apenas o campo de origem
 * (âncora) é comparado, evitando que a sincronização automática entre os
 * campos gere falsos positivos por arredondamento.
 */
function isDirty(draft: Draft, saved: EconomicIndicators): boolean {
  if (draft.selicReference !== saved.selicReference) return true
  if (draft.cdiReference !== saved.cdiReference) return true
  if (draft.ipcaReference !== saved.ipcaReference) return true
  if (draft.gdpReference !== saved.gdpReference) return true
  if (!matchesSaved(draft.selicAnnual, saved.selicAnnual, 2, 2)) return true
  if (!matchesSaved(draft.ipca, saved.ipca, 2, 2)) return true
  if (!matchesSaved(draft.gdp, saved.gdp, 2, 2)) return true
  if (draft.anchor === 'annual') {
    return !matchesSaved(draft.cdiAnnual, annualizeCdi(saved.cdiDailyPercent), 6, 2)
  }
  return !matchesSaved(draft.cdiDaily, saved.cdiDailyPercent, 8, 8)
}

export function SettingsPage({ indicators, onSave }: SettingsPageProps) {
  const reduce = usePrefersReducedMotion()
  const [draft, setDraft] = useState(() => toDraft(indicators))
  const [errors, setErrors] = useState<IndicatorErrors>({})
  const [status, setStatus] = useState('')

  const dirty = useMemo(() => isDirty(draft, indicators), [draft, indicators])

  function patch(partial: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...partial }))
    setStatus('')
  }

  function syncDaily() {
    const parsed = parseLocaleNumber(draft.cdiDaily)
    if (!Number.isFinite(parsed)) return
    try {
      const annual = annualizeCdi(parsed)
      setDraft((current) => ({
        ...current,
        anchor: 'daily',
        cdiDaily: formatInputNumber(parsed, 8),
        cdiAnnual: formatInputNumber(annual, 6, 2),
      }))
    } catch {
      setDraft((current) => ({ ...current, anchor: 'daily' }))
    }
  }

  function syncAnnual() {
    const parsed = parseLocaleNumber(draft.cdiAnnual)
    if (!Number.isFinite(parsed)) return
    try {
      const daily = dailyFromAnnualCdi(parsed)
      setDraft((current) => ({
        ...current,
        anchor: 'annual',
        cdiAnnual: formatInputNumber(parsed, 6, 2),
        cdiDaily: formatInputNumber(daily, 8),
      }))
    } catch {
      setDraft((current) => ({ ...current, anchor: 'annual' }))
    }
  }

  function submit() {
    const nextErrors: IndicatorErrors = {}
    const selicAnnual = parseLocaleNumber(draft.selicAnnual)
    const ipca = parseLocaleNumber(draft.ipca)
    const gdp = parseLocaleNumber(draft.gdp)
    if (!Number.isFinite(selicAnnual)) nextErrors.selicAnnual = 'Informe um número válido.'
    if (!Number.isFinite(ipca)) nextErrors.ipca = 'Informe um número válido.'
    if (!Number.isFinite(gdp)) nextErrors.gdp = 'Informe um número válido.'

    let cdiDailyPercent = Number.NaN
    let cdiAnnual = Number.NaN
    try {
      if (draft.anchor === 'annual') {
        cdiAnnual = parseLocaleNumber(draft.cdiAnnual)
        if (!Number.isFinite(cdiAnnual)) nextErrors.cdiAnnual = 'Informe um número válido.'
        else cdiDailyPercent = dailyFromAnnualCdi(cdiAnnual)
      } else {
        cdiDailyPercent = parseLocaleNumber(draft.cdiDaily)
        if (!Number.isFinite(cdiDailyPercent)) nextErrors.cdiDailyPercent = 'Informe um número válido.'
        else cdiAnnual = annualizeCdi(cdiDailyPercent)
      }
    } catch (error) {
      const message = errorMessage(error)
      if (draft.anchor === 'annual') nextErrors.cdiAnnual = message
      else nextErrors.cdiDailyPercent = message
    }

    if (!Number.isFinite(selicAnnual) || !Number.isFinite(ipca) || !Number.isFinite(gdp) || !Number.isFinite(cdiDailyPercent) || !Number.isFinite(cdiAnnual)) {
      setErrors(nextErrors)
      setStatus('')
      return
    }

    const candidate: EconomicIndicators = {
      selicAnnual,
      cdiDailyPercent,
      ipca,
      gdp,
      selicReference: draft.selicReference,
      cdiReference: draft.cdiReference,
      ipcaReference: draft.ipcaReference,
      gdpReference: draft.gdpReference,
    }
    const checked = validateIndicators(candidate, cdiAnnual)
    if (!checked.ok) {
      setErrors({ ...nextErrors, ...checked.errors })
      setStatus('')
      return
    }

    const saved = onSave(checked.value, cdiAnnual)
    if (!saved.ok) {
      setErrors(saved.errors)
      return
    }
    setErrors({})
  }

  return (
    <div id="painel-settings" role="tabpanel" aria-labelledby="aba-settings">
      <header>
        <h1 className="text-[clamp(1.8rem,3vw,2.6rem)] font-semibold tracking-tight text-ink">Configurações econômicas</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Personalize os indicadores utilizados nas suas simulações financeiras.
        </p>
        <p className="mt-2 text-xs text-muted">{INDICATOR_NOTE}</p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        <IndicatorCard
          icon={Landmark}
          title={
            <>
              Taxa <LuminousText size="1.22em">Selic</LuminousText>
            </>
          }
          description="Valor anual usado como referência informativa."
        >
          <TextField id="selic" label="Taxa anual" suffix="%" inputMode="decimal" value={draft.selicAnnual} error={errors.selicAnnual} onChange={(selicAnnual) => patch({ selicAnnual })} />
          <TextField id="selic-ref" label="Data de referência" value={draft.selicReference} error={errors.selicReference} onChange={(selicReference) => patch({ selicReference })} />
        </IndicatorCard>

        <IndicatorCard icon={Percent} title="CDI" description="Uma única taxa de origem. O campo editado recalcula o equivalente.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="cdi-anual"
              label="CDI anual"
              suffix="%"
              inputMode="decimal"
              value={draft.cdiAnnual}
              error={errors.cdiAnnual}
              hint="Equivalente em 252 dias úteis."
              onChange={(cdiAnnual) => patch({ cdiAnnual, anchor: 'annual' })}
              onBlur={syncAnnual}
            />
            <TextField
              id="cdi-diario"
              label="CDI diário"
              suffix="%"
              inputMode="decimal"
              value={draft.cdiDaily}
              error={errors.cdiDailyPercent}
              hint="Taxa diária percentual."
              onChange={(cdiDaily) => patch({ cdiDaily, anchor: 'daily' })}
              onBlur={syncDaily}
            />
          </div>
          <TextField id="cdi-ref" label="Data de referência" value={draft.cdiReference} error={errors.cdiReference} onChange={(cdiReference) => patch({ cdiReference })} />
        </IndicatorCard>

        <IndicatorCard icon={Activity} title={<LuminousText size="1.22em" delay={1.1} cycle={5.3} hueCycle={8.2}>IPCA</LuminousText>} description="Inflação acumulada em 12 meses.">
          <TextField id="ipca" label="Acumulado em 12 meses" suffix="%" inputMode="decimal" value={draft.ipca} error={errors.ipca} onChange={(ipca) => patch({ ipca })} />
          <TextField id="ipca-ref" label="Referência" value={draft.ipcaReference} error={errors.ipcaReference} onChange={(ipcaReference) => patch({ ipcaReference })} />
        </IndicatorCard>

        <IndicatorCard
          icon={LineChart}
          title={
            <>
              <LuminousText size="1.22em" delay={2.1} cycle={4.9} hueCycle={7.8}>PIB</LuminousText>{' '}
              brasileiro
            </>
          }
          description="Crescimento acumulado em quatro trimestres."
        >
          <TextField id="pib" label="Crescimento em quatro trimestres" suffix="%" inputMode="decimal" value={draft.gdp} error={errors.gdp} onChange={(gdp) => patch({ gdp })} />
          <TextField id="pib-ref" label="Referência" value={draft.gdpReference} error={errors.gdpReference} onChange={(gdpReference) => patch({ gdpReference })} />
        </IndicatorCard>
      </div>

      <AnimatePresence>
        {dirty ? (
          <motion.div
            key="painel-acoes"
            className="glass sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] mt-5 rounded-[24px] p-3 sm:p-4"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            transition={reduce ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <p className="min-h-5 flex-1 text-sm text-muted" role="status">{status}</p>
              <div className="grid grid-cols-1 gap-2 sm:flex">
                <button
                  type="button"
                  className="focus-ring min-h-12 rounded-2xl border border-white/10 px-4 text-sm font-medium sm:order-1"
                  onClick={() => {
                    setDraft(toDraft(DEFAULT_INDICATORS))
                    setErrors({})
                    setStatus('Valores originais carregados no formulário. Salve para aplicar.')
                  }}
                >
                  Restaurar valores originais
                </button>
                <button
                  type="button"
                  className="focus-ring min-h-12 rounded-2xl border border-white/10 px-4 text-sm font-medium sm:order-2"
                  onClick={() => {
                    setDraft(toDraft(indicators))
                    setErrors({})
                    setStatus('Alterações ainda não salvas foram descartadas.')
                  }}
                >
                  Cancelar alterações
                </button>
                <button type="button" className="focus-ring min-h-12 rounded-2xl bg-gain px-5 text-sm font-semibold text-[#042117] sm:order-3" onClick={submit}>
                  Salvar configurações
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
