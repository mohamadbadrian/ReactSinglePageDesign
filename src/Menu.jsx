import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { pages } from './pages/registry.js'

const faNumber = (n) => n.toLocaleString('fa-IR', { minimumIntegerDigits: 2 })

export default function Menu() {
  useEffect(() => {
    document.title = 'دموی صفحات'
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />

      <main className="relative mx-auto max-w-5xl px-6 py-16 sm:py-24">
        <header className="mb-12">
          <span className="inline-block rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
            {pages.length.toLocaleString('fa-IR')} صفحه
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">دموی صفحات</h1>
          <p className="mt-3 max-w-xl leading-7 text-slate-400">
            مجموعه‌ای از صفحات طراحی‌شده با React و Tailwind. روی هر مورد کلیک کنید تا صفحه باز شود.
          </p>
        </header>

        {pages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-slate-500">
            هنوز صفحه‌ای اضافه نشده است.
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((page, i) => (
              <li key={page.slug}>
                <Link
                  to={`/p/${page.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-0.5 hover:border-indigo-400/50 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-600 transition group-hover:text-indigo-400">
                      {faNumber(i + 1)}
                    </span>
                    {page.tag && (
                      <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] text-indigo-300">
                        {page.tag}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-4 text-lg font-bold">{page.title}</h2>
                  {page.description && (
                    <p className="mt-2 text-sm leading-6 text-slate-400">{page.description}</p>
                  )}
                  <span className="mt-auto pt-5 text-sm text-indigo-300 opacity-0 transition group-hover:opacity-100">
                    مشاهده صفحه ←
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
