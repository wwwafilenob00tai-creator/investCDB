import { motion } from 'motion/react'
import { CalendarRange, Percent, TrendingUp, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ControlCard } from '../../components/cards/ControlCard.tsx'
import { ResultCard } from '../../components/cards/ResultCard.tsx'
import { Disclaimer } from '../../components/feedback/Disclaimer.tsx'
import { CdiDropdown } from '../../components/inputs/CdiDropdown.tsx'
import { CustomPercentModal } from '../../components/modals/CustomPercentModal.tsx'
import { InvestmentModal } from '../../components/modals/InvestmentModal.tsx'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.ts'
import { simulateCdb } from '../../services/calculationService.ts'
import { formatBRL, formatPoints } from '../../utils/format.ts'

type CalculatorPageProps = {
  capital: number
  cdiPercent: number
  cdiDailyPercent: number
  cdiAnnual: number
  cdiReference: string
  onCapital: (capital: number) => void
  onCdiPercent: (percent: number) => void
}

export function CalculatorPage({
  capital,
  cdiPercent,
  cdiDailyPercent,
  cdiAnnual,
  cdiReference,
  onCapital,
  onCdiPercent,
}: CalculatorPageProps) {
  const reduce = usePrefersReducedMotion()
  const [editingCapital, setEditingCapital] = useState(false)
  const [editingPercent, setEditingPercent] = useState(false)
  const result = useMemo(
    () => simulateCdb(capital, cdiPercent, cdiDailyPercent),
    [capital, cdiPercent, cdiDailyPercent],
  )
  const entrance = reduce ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const }

  return (
    <div id="painel-calculator" role="tabpanel" aria-labelledby="aba-calculator">
      <motion.header initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={entrance}>
        <h1 className="text-[clamp(1.8rem,3vw,2.6rem)] font-semibold tracking-tight text-ink">Investimento em CDB</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Percent className="h-3.5 w-3.5 text-gain" aria-hidden="true" />
            CDI anual de {formatPoints(cdiAnnual, 2)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarRange className="h-3.5 w-3.5 text-gain" aria-hidden="true" />
            Referência {cdiReference}
          </span>
        </p>
      </motion.header>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-8 lg:gap-5">
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...entrance, delay: reduce ? 0 : 0.05 }}>
          <ControlCard kicker="Indexador" title="Percentual do CDI" icon={Percent}>
            <CdiDropdown value={cdiPercent} onChange={onCdiPercent} onCustom={() => setEditingPercent(true)} />
          </ControlCard>
        </motion.div>
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...entrance, delay: reduce ? 0 : 0.1 }}>
          <ControlCard kicker="Capital" title="Valor do investimento" icon={Wallet}>
            <button
              type="button"
              className="focus-ring w-full rounded-[22px] border border-white/10 bg-black/20 px-4 py-3 text-left"
              onClick={() => setEditingCapital(true)}
            >
              <span className="nums block text-[clamp(1.7rem,4vw,2.7rem)] leading-none font-semibold tracking-tight text-ink">{formatBRL(capital)}</span>
              <span className="mt-2 block text-sm text-muted">Toque para ajustar entre R$ 1,00 e R$ 1.500.000,00</span>
            </button>
          </ControlCard>
        </motion.div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-5 lg:gap-5">
        <motion.div initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...entrance, delay: reduce ? 0 : 0.14 }}>
          <ResultCard
            title="Rendimento mensal"
            icon={TrendingUp}
            net={result.monthlyNet}
            gross={result.monthlyGross}
            rate={result.monthlyRate}
            tax={result.monthlyTax}
            irRate={result.monthlyIrRate}
            periodLabel="mensal"
          />
        </motion.div>
        <motion.div initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...entrance, delay: reduce ? 0 : 0.18 }}>
          <ResultCard
            title="Rendimento anual"
            icon={TrendingUp}
            net={result.annualNet}
            gross={result.annualGross}
            rate={result.annualRate}
            tax={result.annualTax}
            irRate={result.annualIrRate}
            periodLabel="anual"
          />
        </motion.div>
      </div>

      <div className="mt-5 max-w-3xl">
        <Disclaimer />
      </div>

      {editingCapital ? (
        <InvestmentModal
          capital={capital}
          onClose={() => setEditingCapital(false)}
          onConfirm={(next) => {
            onCapital(next)
            setEditingCapital(false)
          }}
        />
      ) : null}
      {editingPercent ? (
        <CustomPercentModal
          initial={cdiPercent}
          onClose={() => setEditingPercent(false)}
          onConfirm={(next) => {
            onCdiPercent(next)
            setEditingPercent(false)
          }}
        />
      ) : null}
    </div>
  )
}
