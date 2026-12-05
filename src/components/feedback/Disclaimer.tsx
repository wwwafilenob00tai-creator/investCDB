import { Info } from 'lucide-react'

export function Disclaimer() {
  return (
    <p className="flex gap-2.5 text-xs leading-relaxed text-muted">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-gain/80" aria-hidden="true" />
      <span>
        Estimativa com taxas constantes, 252 dias úteis no ano e 21 no mês. O resgate simulado é de cerca de 30 dias no mês e 365 dias no ano. IR de 22,5% e 17,5%, apenas sobre o rendimento, e IOF de 0%. Não representa um pagamento garantido pelo banco.
      </span>
    </p>
  )
}
