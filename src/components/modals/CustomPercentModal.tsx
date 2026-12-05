import { useState } from 'react'
import { LIMITS } from '../../constants/economicIndicators.ts'
import { formatShare, parseLocaleNumber } from '../../utils/format.ts'
import { validateCdiPercent } from '../../utils/validation.ts'
import { Modal } from './Modal.tsx'

type CustomPercentModalProps = {
  initial: number
  onClose: () => void
  onConfirm: (percent: number) => void
}

export function CustomPercentModal({ initial, onClose, onConfirm }: CustomPercentModalProps) {
  const [raw, setRaw] = useState(formatShare(initial))
  const parsed = parseLocaleNumber(raw)
  const validation = validateCdiPercent(parsed)

  return (
    <Modal
      title="Percentual personalizado"
      description="Informe o percentual do CDI contratado no CDB."
      onClose={onClose}
    >
      <label className="block">
        <span className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">Percentual do CDI</span>
        <div className="mt-2 flex items-center rounded-2xl border border-white/10 bg-white/5 px-4">
          <input
            inputMode="decimal"
            autoComplete="off"
            className="focus-ring nums w-full bg-transparent py-4 text-3xl outline-none"
            value={raw}
            aria-invalid={!validation.ok}
            onChange={(event) => setRaw(event.target.value)}
          />
          <span className="text-lg text-muted">%</span>
        </div>
      </label>
      <p className="mt-2 min-h-5 text-sm text-rose-300" role="alert">
        {validation.ok ? `Entre ${LIMITS.cdiShareMin}% e ${LIMITS.cdiShareMax}% do CDI.` : validation.message}
      </p>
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
          Aplicar
        </button>
      </div>
    </Modal>
  )
}
