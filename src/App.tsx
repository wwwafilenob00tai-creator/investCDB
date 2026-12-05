import { useCallback, useEffect, useRef, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { AppShell } from './components/layout/AppShell.tsx'
import { SplashScreen } from './components/layout/SplashScreen.tsx'
import { InstallHint } from './components/feedback/InstallHint.tsx'
import { Toast } from './components/feedback/Toast.tsx'
import { TabNav, type AppPage } from './components/navigation/TabNav.tsx'
import { INSTALL_DISMISS_KEY } from './constants/investment.ts'
import { useInvestStore } from './hooks/useInvestStore.ts'
import { CalculatorPage } from './pages/Calculator/CalculatorPage.tsx'
import { SettingsPage } from './pages/Settings/SettingsPage.tsx'
import type { EconomicIndicators, IndicatorErrors } from './types/finance.ts'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type ToastState = {
  message: string
  actionLabel?: string
  onAction?: () => void
}

function isStandalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean }
  return Boolean(
    nav.standalone ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches),
  )
}

function isIos(): boolean {
  const userAgent = navigator.userAgent
  const platform = (navigator as Navigator & { platform?: string }).platform ?? ''
  return /iphone|ipad|ipod/i.test(userAgent) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export default function App() {
  const { capital, cdiPercent, indicators, cdiAnnual, setCapital, setCdiPercent, saveIndicators } =
    useInvestStore()

  // A Splash Screen aparece apenas na inicialização do aplicativo. Ela nunca
  // é reexecutada ao alternar entre as abas internas, pois vive neste nível
  // (acima da navegação) e é desmontada ao terminar.
  const [splashPhase, setSplashPhase] = useState<'active' | 'leaving' | 'hidden'>('active')
  const handleSplashReveal = useCallback(() => {
    setSplashPhase((current) => (current === 'active' ? 'leaving' : current))
  }, [])
  const handleSplashFinished = useCallback(() => setSplashPhase('hidden'), [])

  const [page, setPage] = useState<AppPage>('calculator')
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((next: ToastState) => {
    window.clearTimeout(toastTimer.current)
    setToast(next)
    toastTimer.current = window.setTimeout(() => setToast(null), 4200)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const [canInstall, setCanInstall] = useState(false)
  const [iosInstall] = useState(() => isIos() && !isStandalone())
  const installEvent = useRef<BeforeInstallPromptEvent | null>(null)
  const [installDismissed, setInstallDismissed] = useState(() => {
    try {
      return localStorage.getItem(INSTALL_DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (isStandalone()) return

    function onBeforeInstall(event: Event) {
      event.preventDefault()
      installEvent.current = event as BeforeInstallPromptEvent
      setCanInstall(true)
    }
    function onInstalled() {
      installEvent.current = null
      setCanInstall(false)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const handleInstall = useCallback(() => {
    const event = installEvent.current
    if (!event) return
    void event.prompt()
    void event.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') {
        installEvent.current = null
        setCanInstall(false)
      }
    })
  }, [])

  const handleDismissInstall = useCallback(() => {
    try {
      localStorage.setItem(INSTALL_DISMISS_KEY, '1')
    } catch {
      /* armazenamento indisponível */
    }
    setInstallDismissed(true)
  }, [])

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      setInterval(
        () => {
          void registration.update()
        },
        60 * 60 * 1000,
      )
    },
  })

  // O aviso de nova versão só faz sentido quando uma versão anterior já
  // controlava a página desde o carregamento. Na primeira visita o service
  // worker recém-instalado fica em espera (e depois assume via clientsClaim),
  // e não deve disparar o toast de atualização.
  const [hadController] = useState(() => Boolean(navigator.serviceWorker?.controller))

  const updateToast: ToastState | null = needRefresh && hadController
    ? {
        message: 'Nova versão disponível. Atualize para a versão mais recente.',
        actionLabel: 'Atualizar',
        onAction: () => void updateServiceWorker(true),
      }
    : null

  const handleSaveIndicators = useCallback(
    (next: EconomicIndicators, nextCdiAnnual: number): { ok: true } | { ok: false; errors: IndicatorErrors } => {
      const result = saveIndicators(next, nextCdiAnnual)
      if (result.ok) {
        showToast({
          message: 'Indicadores salvos. Os cálculos já foram atualizados.',
          actionLabel: 'Ver cálculo',
          onAction: () => {
            setPage('calculator')
            setToast(null)
          },
        })
      }
      return result
    },
    [saveIndicators, showToast],
  )

  const showInstallHint = !installDismissed && (canInstall || iosInstall)
  const activeToast = updateToast ?? toast

  return (
    <>
      {splashPhase !== 'hidden' ? (
        <SplashScreen onReveal={handleSplashReveal} onFinished={handleSplashFinished} />
      ) : null}
      {splashPhase !== 'active' ? (
        <AppShell nav={<TabNav page={page} onChange={setPage} />}>
          {showInstallHint ? (
            <InstallHint ios={iosInstall} canInstall={canInstall} onInstall={handleInstall} onDismiss={handleDismissInstall} />
          ) : null}
          {page === 'calculator' ? (
            <CalculatorPage
              capital={capital}
              cdiPercent={cdiPercent}
              cdiDailyPercent={indicators.cdiDailyPercent}
              cdiAnnual={cdiAnnual}
              cdiReference={indicators.cdiReference}
              onCapital={setCapital}
              onCdiPercent={setCdiPercent}
            />
          ) : (
            <SettingsPage indicators={indicators} onSave={handleSaveIndicators} />
          )}
        </AppShell>
      ) : null}
      <Toast
        message={activeToast?.message ?? null}
        actionLabel={activeToast?.actionLabel}
        onAction={activeToast?.onAction}
      />
    </>
  )
}
