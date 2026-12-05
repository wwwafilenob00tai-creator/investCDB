import { Share, Download, X } from 'lucide-react'

type InstallHintProps = {
  ios: boolean
  canInstall: boolean
  onInstall: () => void
  onDismiss: () => void
}

export function InstallHint({ ios, canInstall, onInstall, onDismiss }: InstallHintProps) {
  if (!ios && !canInstall) return null

  return (
    <aside className="glass mb-5 flex items-start gap-3 rounded-3xl px-4 py-3 text-sm text-muted">
      {ios ? <Share className="mt-0.5 h-4 w-4 shrink-0 text-gain" aria-hidden="true" /> : <Download className="mt-0.5 h-4 w-4 shrink-0 text-gain" aria-hidden="true" />}
      <div className="min-w-0 flex-1">
        {ios ? (
          <p>
            No Safari do iPhone, toque em <strong className="font-medium text-ink">Compartilhar</strong> e depois em <strong className="font-medium text-ink">Adicionar à Tela de Início</strong>.
          </p>
        ) : (
          <p>Instale o Invest CDB para abrir como aplicativo, com acesso offline depois do primeiro carregamento.</p>
        )}
      </div>
      {canInstall ? (
        <button type="button" className="focus-ring shrink-0 rounded-full bg-gain px-3 py-1.5 text-xs font-semibold text-[#042117]" onClick={onInstall}>
          Instalar
        </button>
      ) : null}
      <button type="button" className="focus-ring grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-white/5" onClick={onDismiss} aria-label="Dispensar orientação de instalação">
        <X className="h-4 w-4" />
      </button>
    </aside>
  )
}
