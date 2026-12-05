# Invest CDB

Simulador de investimentos em CDB (Certificado de Depósito Bancário), com cálculo
instantâneo de rendimentos mensais e anuais, brutos e líquidos.

## Funcionalidades

- **Calcular investimento** — capital em reais (R$ 1,00 a R$ 1.500.000,00) e percentual
  do CDI (presets de 80% a 200% ou valor personalizado), com resultados instantâneos.
- **Configurar calculadora** — edição dos indicadores econômicos (Selic, CDI, IPCA e PIB)
  com conversão automática entre CDI diário e anualizado e persistência no LocalStorage.
- **PWA instalável** — funciona offline após o primeiro carregamento, com ícones
  dedicados, modo standalone e atualização automática de versões.
- **Interface premium** — dark mode com verde-esmeralda, glassmorphism, animações
  numéricas e responsividade de 320px a 4K.

## Motor financeiro

- Indexado exclusivamente ao CDI (Selic, IPCA e PIB são informativos).
- 21 dias úteis mensais e 252 dias úteis anuais.
- IR regressivo de 22,5% (resgate em ~30 dias) e 17,5% (resgate em ~365 dias),
  incidindo apenas sobre o rendimento. IOF zerado a partir de 30 dias.
- Precisão integral nos cálculos; arredondamento apenas na exibição.

## Indicadores de referência (configuráveis)

| Indicador      | Valor                | Referência                |
| -------------- | -------------------- | ------------------------- |
| Selic anual    | 13,75%               | 01/12/2026                |
| CDI diário     | 0,050788%            | 30/11/2026                |
| CDI anualizado | ≈ 13,65% (calculado) | 30/11/2026                |
| IPCA 12 meses  | 4,63%                | outubro de 2026           |
| PIB 4 tri.     | 1,90%                | segundo trimestre de 2026 |

Esses valores são parâmetros históricos configuráveis do projeto, não cotações em
tempo real. Não há dependência de APIs externas.

## Scripts

```bash
npm run dev       # servidor de desenvolvimento (http://localhost:5173)
npm run build     # verificação de tipos + build de produção (inclui PWA)
npm run preview   # serve o build de produção com PWA ativo (http://localhost:5173)
npm run test      # testes automatizados (Vitest)
npm run lint      # lint (Oxlint)
```

## Ícones PWA

Os ícones em `public/` foram gerados pelo script `scripts/generate-icons.mjs`
(sem dependências externas). Para regenerá-los: `node scripts/generate-icons.mjs`.

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Motion · Lucide · vite-plugin-pwa · Vitest · Oxlint
