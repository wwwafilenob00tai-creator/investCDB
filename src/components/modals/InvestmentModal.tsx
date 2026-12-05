import { useState } from 'react'
import { LIMITS } from '../../constants/economicIndicators.ts'
import { QUICK_AMOUNTS } from '../../constants/investment.ts'
import { formatBRL } from '../../utils/format.ts'
import { capitalToSlider, centsToReais, reaisToCents, sliderToCapital } from '../../utils/money.ts'
import { validateCapital } from '../../utils/validation.ts'
import { Modal } from './Modal.tsx'

type InvestmentModalProps = {
  capital: number
  onClose: () => void
  onConfirm: (capital: number) => void
}

export function InvestmentModal({ capital, onClose, onConfirm }: InvestmentModalProps) {
  const [cents, setCents] = useState(() => reaisToCents(capital))
  const reais = centsToReais(cents)
  const validation = validateCapital(reais)
  const slider = capitalToSlider(validation.ok ? reais : LIMITS.capitalMin)
  const fill = `${(slider / 1000) * 100}%`

  function onMoneyInput(raw: string) {
    const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12)
    setCents(digits ? Number(digits) : 0)
  }

  return (
    <Modal
      title="Valor do investimento"
      description="Escolha o capital aplicado no CDB."
      onClose={onClose}
    >
      <label className="block">
        <span className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">Capital</span>
        <input
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={!validation.ok}
          className="focus-ring nums mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-3xl text-ink outline-none"
          value={formatBRL(reais)}
          onChange={(event) => onMoneyInput(event.target.value)}
        />
      </label>
      <p className="mt-2 min-h-5 text-sm text-rose-300" role="alert">
        {validation.ok ? '' : validation.message}
      </p>

      <div className="mt-2">
        <div className="mb-2 flex items-center justify-between text-xs text-muted">
          <span>R$ 1</span>
          <span className="nums text-gain">{validation.ok ? formatBRL(reais) : '—'}</span>
          <span>R$ 1,5 mi</span>
        </div>
        <input
          className="capital-range"
          type="range"
          min={0}
          max={1000}
          step={1}
          aria-label="Ajustar capital investido"
          aria-valuemin={LIMITS.capitalMin}
          aria-valuemax={LIMITS.capitalMax}
          aria-valuenow={validation.ok ? reais : undefined}
          aria-valuetext={formatBRL(reais)}
          value={slider}
          style={{ ['--fill' as string]: fill }}
          onChange={(event) => setCents(reaisToCents(sliderToCapital(Number(event.target.value))))}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {QUICK_AMOUNTS.map((shortcut) => {
          const selected = reais === shortcut.value
          return (
            <button
              key={shortcut.value}
              type="button"
              className={`focus-ring min-h-11 rounded-2xl border px-2 text-sm ${selected ? 'border-gain/50 bg-gain/15 text-gain-strong' : 'border-white/10 bg-white/5 text-ink'}`}
              onClick={() => setCents(reaisToCents(shortcut.value))}
            >
              {shortcut.label}
            </button>
          )
        })}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button type="button" className="focus-ring min-h-12 rounded-2xl border border-white/10 bg-white/5 font-medium" onClick={onClose}>
          Cancelar
        </button>
        <button
          type="button"
          disabled={!validation.ok}
          className="focus-ring min-h-12 rounded-2xl bg-gain font-semibold text-[#042117] disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => {
            if (validation.ok) onConfirm(validation.value)
          }}
        >
          Confirmar
        </button>
      </div>
    </Modal>
  )
}
