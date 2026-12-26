import { useEffect, useMemo, useState } from 'react'
import './woodOrder.css'
import { COLORS, DOOR_TYPES, INITIAL_STATE, KITCHEN_SIZES, LAYOUTS, PRESETS, PRODUCTS, RATE_EDITOR, DEFAULT_RATES } from './data.js'
import { buildRates, estimate, getTips } from './pricing.js'
import { KitchenPreview, PanelPreview } from './Preview.jsx'
import { AnimatedNumber, Delta, LayoutIcon, OptionCard, ProductIcon, RangeField, Section, Stepper, Toggle, fa, mil, toman } from './ui.jsx'

const STORAGE_KEY = 'wood-order-rates'
const STEPS = ['نوع کار', 'ابعاد', 'متریال', 'یراق و جزئیات', 'ثبت سفارش']
const BAR_COLORS = ['#f59e0b', '#fb923c', '#fcd34d', '#a3e635', '#34d399', '#38bdf8', '#a78bfa', '#f472b6', '#94a3b8', '#e2e8f0', '#fda4af', '#d6d3d1']

const loadOverrides = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}
const latinDigits = (v) => v.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))

export default function WoodOrderPage() {
  const [s, setS] = useState(INITIAL_STATE)
  const [step, setStep] = useState(0)
  const [overrides, setOverrides] = useState(loadOverrides)
  const [showRates, setShowRates] = useState(false)
  const [openDoors, setOpenDoors] = useState(false)
  const [contact, setContact] = useState({ name: '', phone: '', city: '', time: 'فرقی ندارد', note: '' })
  const [errors, setErrors] = useState({})
  const [order, setOrder] = useState(null)
  const [copied, setCopied] = useState(false)

  const set = (patch) => setS((p) => ({ ...p, ...patch }))
  const R = useMemo(() => buildRates(overrides), [overrides])
  const est = useMemo(() => estimate(s, R), [s, R])
  const tips = useMemo(() => getTips(s, est), [s, est])
  const delta = (patch) => estimate({ ...s, ...patch }, R).total - est.total

  const isKitchen = s.product === 'kitchen'
  const product = PRODUCTS.find((p) => p.id === s.product)
  const doors = R.door.filter((d) => !d.only || d.only === s.product)
  const activePreset = PRESETS.find((p) => Object.entries(p.patch).every(([k, v]) => s[k] === v || (!isKitchen && k === 'top')))

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
  }, [overrides])

  const goto = (i) => {
    setStep(Math.max(0, Math.min(STEPS.length - 1, i)))
    document.getElementById('wo-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const pickProduct = (id) => {
    const p = PRODUCTS.find((x) => x.id === id)
    set({ product: id, ...(p.defaults || {}), ...(s.door === 'mirror' && id !== 'wardrobe' ? { door: 'highgloss' } : {}) })
    setOpenDoors(false)
  }

  const summaryText = (code) =>
    [
      `سفارش ${product.label}${code ? ` — کد ${code}` : ''}`,
      isKitchen
        ? `متراژ: زمینی ${fa(s.base, 1)}، دیواری ${fa(s.wall, 1)}، ایستاده ${fa(s.tall)} یونیت، جزیره ${fa(s.island, 1)} متر`
        : `ابعاد: ${fa(s.w)} × ${fa(s.h)} × ${fa(s.d)} سانتی‌متر`,
      `رنگ: ${COLORS.find((c) => c.id === s.color).label}`,
      ...est.lines.map((l) => `• ${l.label}${l.detail ? ` (${l.detail})` : ''}: ${toman(l.amount)} تومان`),
      `جمع برآورد: ${toman(est.total)} تومان`,
      `زمان تحویل: حدود ${fa(est.days)} تا ${fa(est.days + 5)} روز کاری`,
      contact.name && `نام: ${contact.name} — ${contact.phone}`,
      contact.note && `توضیحات: ${contact.note}`,
    ]
      .filter(Boolean)
      .join('\n')

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (contact.name.trim().length < 3) errs.name = 'نام و نام خانوادگی را وارد کنید'
    if (!/^09\d{9}$/.test(contact.phone)) errs.phone = 'شماره موبایل ۱۱ رقمی و با ۰۹ شروع می‌شود'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setOrder({ code: 'CH-' + Date.now().toString(36).slice(-5).toUpperCase(), total: est.total })
    document.getElementById('wo-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(order?.code))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard در دسترس نیست */
    }
  }

  // ───────── اجزای تکراری ─────────
  const optionGrid = (key, list, cols = 'sm:grid-cols-2 xl:grid-cols-4') => (
    <div className={`grid grid-cols-2 gap-3 ${cols}`}>
      {list.map((o, i) => (
        <OptionCard key={o.id} i={i} title={o.label} desc={o.desc} selected={s[key] === o.id} onClick={() => set({ [key]: o.id })} delta={delta({ [key]: o.id })} />
      ))}
    </div>
  )

  const qtyList = (key, list) => (
    <div className="grid gap-3 sm:grid-cols-2">
      {list.map((a) => {
        const q = s[key][a.id] || 0
        return (
          <div key={a.id} className={`flex items-center gap-3 rounded-2xl border p-3 transition-all duration-300 ${q ? 'border-amber-600 bg-amber-50' : 'border-stone-200 bg-white'}`}>
            <div className="flex-1">
              <div className="text-sm font-bold text-stone-900">{a.label}</div>
              <div className="mt-0.5 text-xs text-stone-500">
                {a.desc && `${a.desc} · `}
                {mil(a.price)} میلیون
              </div>
            </div>
            <Stepper small value={q} max={a.max || 9} onChange={(v) => set({ [key]: { ...s[key], [a.id]: v } })} />
          </div>
        )
      })}
    </div>
  )

  // ───────── مراحل ─────────
  const stepProduct = (
    <>
      <Section title="چه چیزی می‌خواهید بسازیم؟" hint="یکی را انتخاب کنید؛ قیمت همین حالا در کنار صفحه محاسبه می‌شود.">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {PRODUCTS.map((p, i) => (
            <OptionCard key={p.id} i={i} title={p.label} desc={p.desc} selected={s.product === p.id} onClick={() => pickProduct(p.id)}>
              <ProductIcon id={p.id} className={`mb-3 size-11 transition-colors duration-300 ${s.product === p.id ? 'text-amber-700' : 'text-stone-400'}`} />
            </OptionCard>
          ))}
        </div>
      </Section>
      <div className="grid gap-3 text-center text-xs text-stone-600 sm:grid-cols-3">
        {[
          ['۱', 'ابعاد را بدهید', 'حتی تقریبی کافی است'],
          ['۲', 'متریال را انتخاب کنید', 'یا یکی از پکیج‌های آماده'],
          ['۳', 'بازدید رایگان', 'اندازه‌گیری دقیق و قرارداد'],
        ].map(([n, t, d]) => (
          <div key={n} className="rounded-2xl bg-stone-100 p-4">
            <div className="mx-auto mb-2 flex size-8 items-center justify-center rounded-full bg-stone-900 font-bold text-amber-400">{n}</div>
            <div className="font-bold text-stone-900">{t}</div>
            <div className="mt-1">{d}</div>
          </div>
        ))}
      </div>
    </>
  )

  const stepDims = isKitchen ? (
    <>
      <Section title="اندازه تقریبی آشپزخانه" hint="اگر متراژ دقیق ندارید یکی را بزنید و بعد با اسلایدرها تنظیم کنید.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {KITCHEN_SIZES.map((k, i) => {
            const active = Object.entries(k.patch).every(([key, v]) => s[key] === v)
            return (
              <OptionCard key={k.label} i={i} title={k.label} desc={`حدود ${k.hint}`} selected={active} onClick={() => set(k.patch)} />
            )
          })}
        </div>
      </Section>
      <Section
        title="متراژ کابینت"
        hint="طول دیوارهایی که کابینت روی آن‌ها می‌نشیند را جمع بزنید."
        aside={
          <span className="shrink-0 rounded-full bg-stone-900 px-3 py-1 text-xs text-amber-300">
            مجموع {fa(est.qty, 1)} متر
          </span>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          <RangeField label="کابینت زمینی" hint="با احتساب جای سینک و گاز" unit="متر" digits={1} min={0.6} max={15} step={0.1} value={s.base} onChange={(v) => set({ base: v })} />
          <RangeField label="کابینت دیواری (هوایی)" hint="بدون جای هود و پنجره" unit="متر" digits={1} min={0} max={15} step={0.1} value={s.wall} onChange={(v) => set({ wall: v })} />
          <RangeField label="جزیره / اپن" hint="عمق ۹۰، پشت هم‌جنس درب" unit="متر" digits={1} min={0} max={4} step={0.1} value={s.island} onChange={(v) => set({ island: v })} />
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4">
            <div>
              <div className="text-sm font-bold text-stone-900">یونیت ایستاده (سوپر)</div>
              <div className="mt-0.5 text-[11px] text-stone-500">هر یونیت ۶۰ سانت؛ برای فر، یخچال توکار یا انباری</div>
            </div>
            <Stepper value={s.tall} max={6} onChange={(v) => set({ tall: v })} />
          </div>
        </div>
      </Section>
      <Section title="چیدمان" hint="تعداد کنج‌ها روی ساخت بدنه و برش صفحه اثر دارد.">
        <div className="grid grid-cols-4 gap-3">
          {LAYOUTS.map((l, i) => (
            <OptionCard key={l.id} i={i} title={l.label} selected={s.layout === l.id} onClick={() => set({ layout: l.id })} delta={delta({ layout: l.id })}>
              <span className={s.layout === l.id ? 'text-amber-700' : 'text-stone-300'}>
                <LayoutIcon id={l.id} />
              </span>
            </OptionCard>
          ))}
        </div>
      </Section>
      <Section title="ارتفاع کابینت دیواری">{optionGrid('wallHeight', R.wallHeight, 'sm:grid-cols-3')}</Section>
      <Section title="یونیت کشو" hint="هر یونیت ۶۰ سانت با سه کشو؛ کشو از درب گران‌تر ولی کاربردی‌تر است.">
        <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4">
          <span className="text-sm text-stone-600">
            {fa(est.counts.drawers)} کشو · {fa(est.counts.baseDoors + est.counts.wallDoors + est.counts.tallDoors)} درب · {fa(est.counts.hinges)} لولا
          </span>
          <Stepper value={est.counts.drawerUnits} max={Math.floor((s.base + s.island) / 0.6)} onChange={(v) => set({ drawerUnits: v })} />
        </div>
      </Section>
    </>
  ) : (
    <>
      <Section
        title={`ابعاد ${product.label}`}
        hint="اندازه دیوار یا فضای موردنظر به سانتی‌متر."
        aside={<span className="shrink-0 rounded-full bg-stone-900 px-3 py-1 text-xs text-amber-300">{fa(est.qty, 1)} مترمربع نما</span>}
      >
        <div className="grid gap-3 md:grid-cols-3">
          <RangeField label="عرض" unit="سانت" min={40} max={600} step={5} value={s.w} onChange={(v) => set({ w: v })} />
          <RangeField label="ارتفاع" unit="سانت" min={40} max={300} step={5} value={s.h} onChange={(v) => set({ h: v })} />
          <RangeField label="عمق" unit="سانت" min={25} max={80} step={1} value={s.d} onChange={(v) => set({ d: v })} />
        </div>
      </Section>
      <Section title="نوع درب">{optionGrid('doorType', DOOR_TYPES, 'sm:grid-cols-3')}</Section>
      <Section title="تعداد کشو">
        <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4">
          <span className="text-sm text-stone-600">
            {est.counts.hasDoor ? `${fa(est.counts.doors)} لنگه درب` : 'بدون درب'}
            {est.counts.hinges > 0 && ` · ${fa(est.counts.hinges)} لولا`}
          </span>
          <Stepper value={s.drawers} max={12} onChange={(v) => set({ drawers: v })} />
        </div>
      </Section>
    </>
  )

  const stepMaterial = (
    <>
      <Section title="پکیج آماده" hint="با یک کلیک همه متریال تنظیم می‌شود؛ بعد هر جزء را جدا تغییر دهید.">
        <div className="grid gap-3 sm:grid-cols-3">
          {PRESETS.map((p, i) => {
            const price = estimate({ ...s, ...p.patch }, R).total
            const active = activePreset?.id === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => set(p.patch)}
                style={{ animationDelay: `${i * 60}ms` }}
                className={`wo-card rounded-2xl border p-4 text-start transition-all duration-300 ${
                  active ? 'border-stone-900 bg-stone-900 text-white shadow-xl' : 'border-stone-200 bg-white hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">{p.label}</span>
                  <span className={active ? 'text-amber-400' : 'text-amber-600'}>{'★'.repeat(i + 1)}</span>
                </div>
                <div className={`mt-1 text-xs ${active ? 'text-stone-300' : 'text-stone-500'}`}>{isKitchen ? p.desc : p.desc.split('،').slice(0, 2).join('،')}</div>
                <div className="mt-3 text-lg font-black tabular-nums">
                  {mil(price)} <span className="text-xs font-normal opacity-70">میلیون تومان</span>
                </div>
              </button>
            )
          })}
        </div>
      </Section>
      <Section title="جنس بدنه" hint="اسکلت کار؛ دیده نمی‌شود ولی عمر کار به آن بستگی دارد.">
        {optionGrid('body', R.body)}
      </Section>
      <Section title="جنس درب" hint="بیشترین تأثیر را روی ظاهر و قیمت دارد.">
        {optionGrid('door', doors, 'sm:grid-cols-3 xl:grid-cols-4')}
      </Section>
      <Section title="رنگ" hint="رنگ روی قیمت اثر ندارد؛ نمونه واقعی در بازدید نشان داده می‌شود.">
        <div className="flex flex-wrap gap-3">
          {COLORS.map((c) => (
            <button key={c.id} type="button" onClick={() => set({ color: c.id })} className="group flex flex-col items-center gap-1.5" aria-pressed={s.color === c.id}>
              <span
                className={`size-11 rounded-full border-2 shadow-inner transition-all duration-300 group-hover:scale-110 ${s.color === c.id ? 'scale-110 border-amber-600 ring-4 ring-amber-600/25' : 'border-white ring-1 ring-stone-300'}`}
                style={{ background: c.hex }}
              />
              <span className={`text-[11px] ${s.color === c.id ? 'font-bold text-amber-700' : 'text-stone-500'}`}>{c.label}</span>
            </button>
          ))}
        </div>
      </Section>
      {isKitchen ? (
        <>
          <Section title="صفحه کابینت" hint="قیمت بر اساس متر طول با عمق ۶۰ و با نصب.">
            {optionGrid('top', R.top, 'sm:grid-cols-3')}
            {R.top.find((t) => t.id === s.top)?.stone && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Toggle checked={s.cutSink} onChange={(v) => set({ cutSink: v })} label="برش جای سینک" price={`${mil(R.misc.cutout)} م`} />
                <Toggle checked={s.cutHob} onChange={(v) => set({ cutHob: v })} label="برش جای گاز صفحه‌ای" price={`${mil(R.misc.cutout)} م`} />
              </div>
            )}
          </Section>
          <Section title="بین‌کابینتی" hint="فاصله بین صفحه و کابینت دیواری.">
            {optionGrid('backsplash', R.backsplash, 'sm:grid-cols-3')}
          </Section>
        </>
      ) : (
        <Section title="جزئیات ساخت">
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle checked={s.backPanel16} onChange={(v) => set({ backPanel16: v })} label="پشت‌بند ۱۶ میل" desc="به‌جای فیبر ۳ میل؛ محکم‌تر و مناسب دیوار نم‌دار" />
            <Toggle checked={s.toCeiling} onChange={(v) => set({ toCeiling: v })} label="فیلر و تاج تا سقف" desc="پر کردن فاصله بالای کار تا سقف" />
          </div>
        </Section>
      )}
    </>
  )

  const stepDetails = (
    <>
      <Section title="کیفیت یراق" hint="لولا و ریل؛ چیزی که هر روز با آن سروکار دارید.">
        {optionGrid('hardware', R.hardware)}
      </Section>
      <Section title="دستگیره" hint={!isKitchen && est.counts.sliding ? 'درب ریلی دستگیره توکار دارد؛ این انتخاب فقط روی کشوها اعمال می‌شود.' : undefined}>
        {optionGrid('handle', R.handle)}
      </Section>
      {isKitchen ? (
        <>
          <Section title="پاخور">{optionGrid('plinth', R.plinth, 'sm:grid-cols-3')}</Section>
          <Section title="نورپردازی" hint="هر کدام را روشن کنید و نتیجه را در پیش‌نمایش ببینید.">
            <div className="grid gap-3 sm:grid-cols-2">
              {R.light.map((l) => (
                <Toggle
                  key={l.id}
                  checked={s.lights.includes(l.id)}
                  onChange={(v) => set({ lights: v ? [...s.lights, l.id] : s.lights.filter((x) => x !== l.id) })}
                  label={l.label}
                  desc={l.desc}
                />
              ))}
            </div>
          </Section>
          <Section title="اکسسوری داخل کابینت">{qtyList('acc', R.acc)}</Section>
        </>
      ) : (
        <>
          <Section title="نور">
            <Toggle checked={s.innerLight} onChange={(v) => set({ innerLight: v })} label="نور داخلی LED با سنسور درب" desc="با باز شدن درب روشن می‌شود" />
          </Section>
          {s.product === 'wardrobe' && <Section title="اکسسوری داخل کمد">{qtyList('wacc', R.wacc)}</Section>}
        </>
      )}
    </>
  )

  const input = 'w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-4 focus:ring-amber-600/15'
  const stepSubmit = (
    <form onSubmit={submit} noValidate>
      <Section title="خدمات">
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle checked={s.install} onChange={(v) => set({ install: v })} label="نصب در محل" desc="توسط تیم نصاب کارگاه" />
          <Toggle checked={s.delivery} onChange={(v) => set({ delivery: v })} label="حمل تا محل" desc="داخل شهر" />
          <Toggle checked={s.demolition} onChange={(v) => set({ demolition: v })} label="دمونتاژ کار قدیمی" desc="باز کردن و جمع‌آوری کابینت یا کمد فعلی" />
          <Toggle checked={s.vat} onChange={(v) => set({ vat: v })} label="فاکتور رسمی" desc={`با ${fa(R.misc.vat * 100)}٪ ارزش افزوده`} />
          {s.delivery && (
            <>
              <Toggle checked={s.noElevator} onChange={(v) => set({ noElevator: v })} label="ساختمان آسانسور ندارد" desc="حمل با پله محاسبه می‌شود" />
              {s.noElevator && (
                <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-3.5">
                  <span className="text-sm font-bold text-stone-900">طبقه</span>
                  <Stepper small value={s.floor} min={1} max={10} onChange={(v) => set({ floor: v })} />
                </div>
              )}
            </>
          )}
        </div>
      </Section>
      <Section title="اطلاعات تماس" hint="برای هماهنگی بازدید رایگان و اندازه‌گیری دقیق با شما تماس می‌گیریم.">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-stone-600">نام و نام خانوادگی *</span>
            <input className={input} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} autoComplete="name" />
            {errors.name && <span className="mt-1 block text-xs text-rose-600">{errors.name}</span>}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-stone-600">شماره موبایل *</span>
            <input
              className={`${input} text-left tabular-nums`}
              dir="ltr"
              inputMode="numeric"
              placeholder="09xxxxxxxxx"
              maxLength={11}
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: latinDigits(e.target.value).replace(/\D/g, '') })}
              autoComplete="tel"
            />
            {errors.phone && <span className="mt-1 block text-xs text-rose-600">{errors.phone}</span>}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-stone-600">شهر / محله</span>
            <input className={input} value={contact.city} onChange={(e) => setContact({ ...contact, city: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-stone-600">زمان مناسب تماس</span>
            <select className={input} value={contact.time} onChange={(e) => setContact({ ...contact, time: e.target.value })}>
              {['فرقی ندارد', 'صبح (۹ تا ۱۲)', 'بعدازظهر (۱۲ تا ۱۷)', 'عصر (۱۷ تا ۲۱)'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-stone-600">توضیحات</span>
            <textarea className={`${input} min-h-24 resize-y`} placeholder="مثلاً: یخچال ساید دارم، سقف کاذب است، پنجره بالای سینک…" value={contact.note} onChange={(e) => setContact({ ...contact, note: e.target.value })} />
          </label>
        </div>
      </Section>
      <button type="submit" className="w-full rounded-2xl bg-amber-600 py-4 text-base font-bold text-white shadow-lg shadow-amber-600/30 transition hover:bg-amber-500 active:scale-[.99]">
        ثبت سفارش و درخواست بازدید رایگان
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-stone-500">
        ثبت سفارش تعهد مالی ندارد. قیمت نهایی پس از بازدید و اندازه‌گیری در قرارداد نوشته می‌شود.
      </p>
    </form>
  )

  const success = order && (
    <div className="wo-step relative overflow-hidden py-6 text-center">
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          className="wo-confetti absolute top-0 block h-3 w-2 rounded-sm"
          style={{ left: `${4 + i * 4.3}%`, background: BAR_COLORS[i % 8], animationDelay: `${(i % 7) * 0.12}s` }}
        />
      ))}
      <svg viewBox="0 0 80 80" className="wo-pop mx-auto size-20">
        <circle cx="40" cy="40" r="38" fill="#059669" />
        <path className="wo-check" d="M23 41l12 12 23-25" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h3 className="mt-5 text-2xl font-black text-stone-900">سفارش شما ثبت شد</h3>
      <p className="mt-2 text-sm text-stone-600">
        {contact.name} عزیز، برای هماهنگی بازدید با شماره <bdi className="tabular-nums">{contact.phone}</bdi> تماس می‌گیریم.
      </p>
      <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-stone-100 p-4">
          <div className="text-xs text-stone-500">کد پیگیری</div>
          <div className="mt-1 text-lg font-black tracking-wider text-stone-900" dir="ltr">
            {order.code}
          </div>
        </div>
        <div className="rounded-2xl bg-stone-100 p-4">
          <div className="text-xs text-stone-500">برآورد قیمت</div>
          <div className="mt-1 text-lg font-black text-stone-900">{mil(order.total)} میلیون</div>
        </div>
      </div>
      <div className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-3">
        <button type="button" onClick={copy} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 transition hover:border-amber-500">
          {copied ? 'کپی شد ✓' : 'کپی خلاصه سفارش'}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(summaryText(order.code))}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500"
        >
          ارسال در واتساپ
        </a>
        <button
          type="button"
          onClick={() => {
            setOrder(null)
            setStep(0)
          }}
          className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-700"
        >
          سفارش جدید
        </button>
      </div>
    </div>
  )

  const stepViews = [stepProduct, stepDims, stepMaterial, stepDetails, stepSubmit]

  // ───────── خلاصه و قیمت ─────────
  const summary = (
    <aside className="wo-scroll order-first rounded-3xl bg-stone-900 p-4 text-white shadow-2xl shadow-stone-900/30 lg:sticky lg:top-5 lg:order-last lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
      <div className="relative overflow-hidden rounded-2xl">
        {isKitchen ? <KitchenPreview s={s} R={R} /> : <PanelPreview s={s} open={openDoors} />}
        {!isKitchen && est.counts.hasDoor && s.product !== 'tv' && (
          <button
            type="button"
            onClick={() => setOpenDoors((o) => !o)}
            className="absolute top-2 left-2 rounded-full bg-stone-900/80 px-3 py-1.5 text-[11px] text-white backdrop-blur transition hover:bg-stone-900"
          >
            {openDoors ? 'بستن درب‌ها' : 'دیدن داخل کمد'}
          </button>
        )}
      </div>

      <div className="mt-4 px-1">
        <div className="text-xs text-stone-400">برآورد قیمت {product.label}</div>
        <div key={est.total} className="wo-flash mt-1 flex items-baseline gap-2">
          <span className="text-3xl font-black text-amber-400 sm:text-4xl">
            <AnimatedNumber value={est.total} />
          </span>
          <span className="text-sm text-stone-300">تومان</span>
        </div>
        <div className="mt-1 text-xs text-stone-400">
          بازه واقعی پس از بازدید: {mil(est.low)} تا {mil(est.high)} میلیون
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            [`هر ${est.unit}`, `${mil(est.perUnit)} م`],
            ['تحویل', `${fa(est.days)}–${fa(est.days + 5)} روز`],
            ['پیش‌پرداخت', `${mil(est.deposit)} م`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/[0.07] px-1 py-2.5">
              <div className="text-[10px] text-stone-400">{k}</div>
              <div className="mt-0.5 text-xs font-bold tabular-nums">{v}</div>
            </div>
          ))}
        </div>

        {/* سهم هر بخش از قیمت */}
        <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-white/10">
          {est.lines.map((l, i) => (
            <div key={l.key} title={l.label} style={{ width: `${(l.amount / est.total) * 100}%`, background: BAR_COLORS[i % BAR_COLORS.length], transition: 'width .6s cubic-bezier(.2,.7,.2,1)' }} />
          ))}
        </div>
        <ul className="mt-3 space-y-2.5">
          {est.lines.map((l, i) => (
            <li key={l.key} className="flex items-start gap-2 text-xs">
              <span className="mt-1 size-2 shrink-0 rounded-full" style={{ background: BAR_COLORS[i % BAR_COLORS.length] }} />
              <span className="flex-1">
                <span className="block text-stone-100">{l.label}</span>
                {l.detail && <span className="mt-0.5 block text-[10.5px] leading-4 text-stone-400">{l.detail}</span>}
              </span>
              <span className="shrink-0 font-medium tabular-nums text-stone-100">{toman(l.amount)}</span>
            </li>
          ))}
        </ul>

        {tips.length > 0 && (
          <div className="mt-5 space-y-2">
            <div className="text-[11px] font-bold text-stone-300">نکته‌های کارشناس</div>
            {tips.map((t) => (
              <div key={t.text} className={`wo-step rounded-xl border px-3 py-2 text-[11px] leading-5 ${t.tone === 'warn' ? 'border-amber-500/40 bg-amber-500/10 text-amber-200' : 'border-white/10 bg-white/5 text-stone-300'}`}>
                {t.tone === 'warn' ? '⚠ ' : '💡 '}
                {t.text}
              </div>
            ))}
          </div>
        )}

        <button type="button" onClick={() => setShowRates(true)} className="mt-5 w-full rounded-xl border border-white/15 py-2.5 text-xs text-stone-300 transition hover:border-amber-400 hover:text-amber-300">
          ⚙ نرخ‌نامه (ویژه کارگاه)
        </button>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-[#f7f2ea] pb-24 text-stone-800 lg:pb-10">
      {/* سربرگ */}
      <header className="wo-grain relative overflow-hidden text-white">
        <div className="wo-float absolute -top-8 left-[8%] size-32 rounded-3xl border border-amber-400/20 bg-amber-400/5" style={{ '--r': '12deg' }} />
        <div className="wo-float absolute top-16 left-[30%] size-14 rounded-2xl border border-amber-400/20 bg-amber-400/10" style={{ '--r': '-18deg', animationDelay: '-3s' }} />
        <div className="wo-float absolute -bottom-10 left-[52%] size-24 rounded-full border border-amber-400/15" style={{ animationDelay: '-5s' }} />
        <div className="relative mx-auto max-w-7xl px-5 py-10 sm:py-14">
          <span className="wo-step inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs text-amber-300">
            سفارش آنلاین کارهای چوبی
          </span>
          <h1 className="wo-step mt-4 max-w-2xl text-3xl leading-[1.5] font-black sm:text-5xl sm:leading-[1.4]" style={{ animationDelay: '80ms' }}>
            قیمت کابینت و کمدتان را <span className="text-amber-400">همین حالا</span> ببینید
          </h1>
          <p className="wo-step mt-3 max-w-xl text-sm leading-7 text-stone-300" style={{ animationDelay: '160ms' }}>
            ابعاد را بدهید، متریال را انتخاب کنید و ریز قیمت را لحظه‌ای ببینید. بدون تماس، بدون انتظار.
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-5 px-3 py-5 sm:px-5 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div id="wo-form" className="scroll-mt-4 rounded-3xl bg-white/70 p-4 shadow-sm ring-1 ring-stone-200 sm:p-7">
          {order ? (
            success
          ) : (
            <>
              {/* نوار مراحل */}
              <ol className="mb-7 flex items-center gap-1 sm:gap-2">
                {STEPS.map((label, i) => (
                  <li key={label} className="flex flex-1 items-center gap-1 sm:gap-2">
                    <button type="button" onClick={() => goto(i)} className="group flex flex-col items-center gap-1.5 sm:flex-row" aria-current={i === step ? 'step' : undefined}>
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${
                          i === step ? 'scale-110 bg-amber-600 text-white shadow-lg shadow-amber-600/40' : i < step ? 'bg-stone-900 text-amber-400' : 'bg-stone-200 text-stone-500 group-hover:bg-stone-300'
                        }`}
                      >
                        {i < step ? '✓' : fa(i + 1)}
                      </span>
                      <span className={`text-[10px] whitespace-nowrap sm:text-xs ${i === step ? 'font-bold text-stone-900' : 'text-stone-500'}`}>{label}</span>
                    </button>
                    {i < STEPS.length - 1 && (
                      <span className="hidden h-0.5 flex-1 overflow-hidden rounded bg-stone-200 sm:block">
                        <span className="block h-full bg-stone-900 transition-all duration-500" style={{ width: i < step ? '100%' : '0%' }} />
                      </span>
                    )}
                  </li>
                ))}
              </ol>

              <div key={`${step}-${isKitchen}`} className="wo-step">
                {stepViews[step]}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-stone-200 pt-5">
                <button type="button" onClick={() => goto(step - 1)} disabled={step === 0} className="rounded-xl px-5 py-3 text-sm font-medium text-stone-600 transition hover:bg-stone-100 disabled:invisible">
                  → مرحله قبل
                </button>
                {step < STEPS.length - 1 && (
                  <div className="flex gap-2">
                    {step > 0 && step < STEPS.length - 2 && (
                      <button type="button" onClick={() => goto(STEPS.length - 1)} className="rounded-xl px-4 py-3 text-sm font-medium text-amber-700 transition hover:bg-amber-50">
                        همین کافیه، ثبت سفارش
                      </button>
                    )}
                    <button type="button" onClick={() => goto(step + 1)} className="rounded-xl bg-stone-900 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-stone-700 active:scale-95">
                      {STEPS[step + 1]} ←
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {summary}
      </main>

      {/* نوار قیمت موبایل */}
      {!order && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-white/10 bg-stone-900/95 py-3 pr-4 pl-24 text-white backdrop-blur lg:hidden">
          <div>
            <div className="text-[10px] text-stone-400">برآورد قیمت</div>
            <div className="text-lg font-black text-amber-400">
              <AnimatedNumber value={est.total} /> <span className="text-[10px] font-normal text-stone-300">تومان</span>
            </div>
          </div>
          <button type="button" onClick={() => goto(step < STEPS.length - 1 ? step + 1 : step)} className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold">
            {step < STEPS.length - 1 ? 'ادامه' : 'ثبت'}
          </button>
        </div>
      )}

      {showRates && <RatesPanel R={R} overrides={overrides} setOverrides={setOverrides} onClose={() => setShowRates(false)} />}
    </div>
  )
}

/** پنل ویرایش نرخ‌ها برای صاحب کارگاه */
function RatesPanel({ R, overrides, setOverrides, onClose }) {
  const setRate = (path, raw) => {
    const next = { ...overrides }
    if (raw === '' || !Number.isFinite(Number(raw))) delete next[path]
    else next[path] = Number(raw)
    setOverrides(next)
  }
  const changed = Object.keys(overrides).length

  const row = (path, label, value) => (
    <label key={path} className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-xs text-stone-700">{label}</span>
      <input
        type="number"
        dir="ltr"
        step={value < 10 ? 0.01 : 10000}
        min="0"
        value={value}
        onChange={(e) => setRate(path, e.target.value)}
        className={`w-32 rounded-lg border px-2 py-1.5 text-left text-xs tabular-nums outline-none focus:border-amber-600 ${path in overrides ? 'border-amber-500 bg-amber-50' : 'border-stone-300 bg-white'}`}
      />
    </label>
  )

  return (
    <div className="fixed inset-0 z-[9998] flex justify-start bg-stone-950/60 backdrop-blur-sm" onClick={onClose}>
      <div className="wo-step flex h-full w-full max-w-md flex-col bg-[#f7f2ea] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 p-4">
          <div>
            <h2 className="font-black text-stone-900">نرخ‌نامه کارگاه</h2>
            <p className="mt-0.5 text-[11px] text-stone-500">تغییرات بلافاصله اعمال و در همین مرورگر ذخیره می‌شود.</p>
          </div>
          <button type="button" onClick={onClose} className="flex size-9 items-center justify-center rounded-full bg-stone-200 text-stone-700 hover:bg-stone-300" aria-label="بستن">
            ✕
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {RATE_EDITOR.map((g) => (
            <div key={g.group + (g.field || '')} className="rounded-2xl bg-white p-3.5 ring-1 ring-stone-200">
              <h3 className="mb-1.5 text-xs font-bold text-amber-700">{g.title}</h3>
              {g.labels
                ? Object.entries(g.labels).map(([k, label]) => row(`${g.group}.${k}`, label, R[g.group][k]))
                : R[g.group].map((o) => row(`${g.group}.${o.id}.${g.field}`, o.label, o[g.field] ?? DEFAULT_RATES[g.group].find((d) => d.id === o.id)?.[g.field] ?? 0))}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-stone-200 p-4">
          <span className="text-xs text-stone-500">{changed ? `${fa(changed)} نرخ تغییر کرده` : 'نرخ‌های پیش‌فرض'}</span>
          <button type="button" disabled={!changed} onClick={() => setOverrides({})} className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-medium text-white disabled:opacity-30">
            بازگشت به پیش‌فرض
          </button>
        </div>
      </div>
    </div>
  )
}
