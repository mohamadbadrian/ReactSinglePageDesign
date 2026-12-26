import { Suspense, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { findPage } from './pages/registry.js'

export default function PageShell() {
  const { slug } = useParams()
  const page = findPage(slug)

  useEffect(() => {
    document.title = page ? `${page.title} | دموی صفحات` : 'دموی صفحات'
    window.scrollTo(0, 0)
  }, [page])

  if (!page) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-6xl font-black text-slate-700">۴۰۴</p>
        <p className="text-slate-400">صفحه‌ای با این آدرس پیدا نشد.</p>
        <Link to="/" className="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-200">
          بازگشت به منو
        </Link>
      </div>
    )
  }

  const Page = page.component

  return (
    <>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center text-slate-400">در حال بارگذاری…</div>
        }
      >
        <Page />
      </Suspense>

      {/* دکمه شناور بازگشت به منو — روی همه صفحات دمو نمایش داده می‌شود */}
      <Link
        to="/"
        title="بازگشت به منو"
        className="fixed bottom-4 left-4 z-[9999] flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-2 text-xs font-medium text-white opacity-60 shadow-lg ring-1 ring-white/20 backdrop-blur transition hover:opacity-100"
      >
        <span aria-hidden>☰</span>
        منو
      </Link>
    </>
  )
}
