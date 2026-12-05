import type { CSSProperties, ReactNode } from 'react'

type LuminousTextProps = {
  children: ReactNode
  /** Deslocamento inicial do ciclo, em segundos. Permite variar discretamente entre indicadores. */
  delay?: number
  /** Duração do ciclo do feixe de luz, em segundos (aprox. 4 a 6s). */
  cycle?: number
  /** Duração do ciclo de cores (verde-esmeralda → azul-ciano → roxo → rosa), em segundos. */
  hueCycle?: number
  /** Tamanho da fonte relativo ao título (ex.: "1.22em"). */
  size?: string
}

/**
 * Texto com iluminação RGB premium: degradê multicolorido recortado nas letras,
 * feixe de luz que atravessa a palavra e brilho suave. A animação é feita
 * apenas por CSS (barata em dispositivos móveis) e respeita
 * prefers-reduced-motion por meio das regras globais.
 */
export function LuminousText({ children, delay = 0, cycle = 4.6, hueCycle = 7.5, size }: LuminousTextProps) {
  const style = {
    '--luminous-delay': `${delay}s`,
    '--luminous-cycle': `${cycle}s`,
    '--luminous-hue-cycle': `${hueCycle}s`,
    ...(size ? { fontSize: size } : null),
  } as CSSProperties

  return (
    <span className="luminous-text" style={style}>
      {children}
    </span>
  )
}
