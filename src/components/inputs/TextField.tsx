type TextFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  hint?: string
  suffix?: string
  inputMode?: 'decimal' | 'text'
}

export function TextField({ id, label, value, onChange, onBlur, error, hint, suffix, inputMode = 'text' }: TextFieldProps) {
  return (
    <label className="block" htmlFor={id}>
      <span className="text-xs font-medium tracking-wide text-muted uppercase">{label}</span>
      <span className={`mt-2 flex items-center rounded-2xl border bg-black/25 px-3 ${error ? 'border-rose-300/50' : 'border-white/10'}`}>
        <input
          id={id}
          value={value}
          inputMode={inputMode}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-erro` : hint ? `${id}-dica` : undefined}
          className="focus-ring nums min-h-12 w-full bg-transparent py-2 text-base text-ink outline-none"
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />
        {suffix ? <span className="pl-2 text-sm text-muted">{suffix}</span> : null}
      </span>
      {error ? (
        <span id={`${id}-erro`} className="mt-1.5 block text-xs text-rose-300">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-dica`} className="mt-1.5 block text-xs text-muted">
          {hint}
        </span>
      ) : null}
    </label>
  )
}
