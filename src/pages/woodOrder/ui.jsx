import { useEffect, useRef, useState } from 'react'

export const fa = (n, d = 0) => Number(n).toLocaleString('fa-IR', { maximumFractionDigits: d })
export const toman = (n) => fa(Math.round(n))
export const mil = (n) => fa(n / 1e6, 1)

/** عدد متحرک؛ هنگام تغییر مقدار، نرم شمارش می‌کند */
export function AnimatedNumber({ value, step = 100_000, duration = 650 }) {
  const [shown, setShown] = useState(value)
  const current = useRef(value)
  useEffect(() => {
    const start = current.current
    const diff = value - start
    if (!diff) return
    let raf
    const t0 = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration)
      const v = start + diff * (1 - Math.pow(1 - p, 3))
      current.current = v
      setShown(v)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return <span>{toman(Math.round(shown / step) * step)}</span>
}

export function Section({ title, hint, children, aside }) {
  return (
    <section className="mb-9">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-stone-900">{title}</h3>
          {hint && <p className="mt-1 text-xs leading-5 text-stone-500">{hint}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** برچسب اختلاف قیمت نسبت به انتخاب فعلی */
export function Delta({ value, selected }) {
  if (selected)
    return <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[11px] font-medium text-white">انتخاب شما</span>
  if (Math.abs(value) < 50_000)
    return <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-500">هم‌قیمت</span>
  const up = value > 0
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${up ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}
    >
      {up ? '▲' : '▼'} {mil(Math.abs(value))} میلیون
    </span>
  )
}

export function OptionCard({ selected, onClick, title, desc, delta, i = 0, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      style={{ animationDelay: `${i * 40}ms` }}
      className={`wo-card relative flex h-full w-full flex-col rounded-2xl border p-3.5 text-start transition-all duration-300 ${
        selected
          ? 'border-amber-600 bg-amber-50 shadow-lg shadow-amber-900/10 ring-2 ring-amber-600/25'
          : 'border-stone-200 bg-white hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md'
      }`}
    >
      {selected && (
        <span className="wo-pop absolute -top-2 -left-2 flex size-6 items-center justify-center rounded-full bg-amber-600 text-xs text-white shadow">
          ✓
        </span>
      )}
      {children}
      <span className="text-sm font-bold text-stone-900">{title}</span>
      {desc && <span className="mt-1 text-xs leading-5 text-stone-500">{desc}</span>}
      {delta !== undefined && (
        <span className="mt-auto pt-2.5">
          <Delta value={delta} selected={selected} />
        </span>
      )}
    </button>
  )
}

export function Stepper({ value, onChange, min = 0, max = 99, small }) {
  const size = small ? 'size-7 text-sm' : 'size-9 text-lg'
  const btn = `${size} flex items-center justify-center rounded-full border border-stone-300 bg-white font-bold text-stone-700 transition hover:border-amber-500 hover:text-amber-700 active:scale-90 disabled:opacity-30`
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} aria-label="کم">
        −
      </button>
      <span className={`${small ? 'w-5 text-sm' : 'w-7 text-lg'} text-center font-bold tabular-nums text-stone-900`}>{fa(value)}</span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} aria-label="زیاد">
        +
      </button>
    </div>
  )
}

export function RangeField({ label, hint, value, onChange, min, max, step = 1, unit, digits = 0 }) {
  const clamp = (v) => Math.min(max, Math.max(min, Math.round(v / step) * step))
  const pct = ((value - min) / (max - min)) * 100
  const nudge = `flex size-7 items-center justify-center rounded-full border border-stone-300 text-stone-600 transition hover:border-amber-500 hover:text-amber-700 active:scale-90`
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-sm font-bold text-stone-900">{label}</div>
          {hint && <div className="mt-0.5 text-[11px] text-stone-500">{hint}</div>}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className={nudge} onClick={() => onChange(clamp(value - step))} aria-label="کم">
            −
          </button>
          <div className="min-w-16 text-center">
            <span className="text-xl font-black tabular-nums text-amber-700">{fa(value, digits)}</span>
            <span className="ms-1 text-[11px] text-stone-500">{unit}</span>
          </div>
          <button type="button" className={nudge} onClick={() => onChange(clamp(value + step))} aria-label="زیاد">
            +
          </button>
        </div>
      </div>
      <input
        type="range"
        className="wo-range mt-3"
        style={{ '--p': `${pct}%` }}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        aria-label={label}
      />
    </div>
  )
}

export function Toggle({ checked, onChange, label, desc, price }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-start transition-all duration-300 ${
        checked ? 'border-amber-600 bg-amber-50' : 'border-stone-200 bg-white hover:border-amber-400'
      }`}
    >
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${checked ? 'bg-amber-600' : 'bg-stone-300'}`}>
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all duration-300 ${checked ? 'right-[22px]' : 'right-0.5'}`}
        />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-bold text-stone-900">{label}</span>
        {desc && <span className="mt-0.5 block text-xs leading-5 text-stone-500">{desc}</span>}
      </span>
      {price && <span className="shrink-0 text-xs text-stone-500">{price}</span>}
    </button>
  )
}

export function ProductIcon({ id, className = 'size-10' }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const shapes = {
    kitchen: (
      <>
        <rect x="4" y="5" width="32" height="9" rx="1.5" {...p} />
        <path d="M14.5 5v9M25.5 5v9" {...p} />
        <rect x="4" y="21" width="32" height="14" rx="1.5" {...p} />
        <path d="M20 21v14M4 25.5h16M2.5 21h35" {...p} />
      </>
    ),
    wardrobe: (
      <>
        <rect x="6" y="4" width="28" height="32" rx="1.5" {...p} />
        <path d="M20 4v32M16.5 18v5M23.5 18v5" {...p} />
      </>
    ),
    tv: (
      <>
        <rect x="9" y="6" width="22" height="13" rx="1.5" {...p} />
        <rect x="4" y="26" width="32" height="8" rx="1.5" {...p} />
        <path d="M14.5 26v8M25.5 26v8" {...p} />
      </>
    ),
    shoe: (
      <>
        <rect x="7" y="8" width="26" height="26" rx="1.5" {...p} />
        <path d="M7 17h26M7 26h26M20 8v26" {...p} />
      </>
    ),
    bookshelf: (
      <>
        <rect x="6" y="4" width="28" height="32" rx="1.5" {...p} />
        <path d="M6 14.5h28M6 25h28M11 8v6.5M15 9v5.5M24 18v7M28 19v6M12 29v7" {...p} />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {shapes[id]}
    </svg>
  )
}

export function LayoutIcon({ id }) {
  const bars = {
    I: <rect x="6" y="8" width="36" height="9" rx="2" />,
    L: <path d="M6 8h36v9H15v23H6z" />,
    U: <path d="M6 8h36v32h-9V17H15v23H6z" />,
    G: (
      <>
        <rect x="6" y="8" width="36" height="9" rx="2" />
        <rect x="6" y="31" width="36" height="9" rx="2" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 48 48" className="mb-2 size-10 fill-current" aria-hidden>
      {bars[id]}
    </svg>
  )
}
