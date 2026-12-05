export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#07111c] shadow-[0_0_0_1px_rgba(62,240,176,0.38),0_10px_24px_rgba(0,0,0,0.35)]">
        <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
          <path d="M7 23 V16" stroke="#7f93ab" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 23 V12" stroke="#9eeed2" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M19 23 V9" stroke="#3ef0b0" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M25 23 V6" stroke="#f4fffb" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M6 18.5 12.5 14 18 16.2 26.5 7" fill="none" stroke="#3ef0b0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26.5" cy="7" r="1.35" fill="#d9fff2" />
        </svg>
      </span>
      <div className="leading-none">
        <p className="text-[1.05rem] font-semibold tracking-tight text-ink">
          Invest <span className="text-gain">CDB</span>
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted">Renda fixa</p>
      </div>
    </div>
  )
}
