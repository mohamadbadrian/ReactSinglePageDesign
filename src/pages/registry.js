import { lazy } from 'react'

/**
 * فهرست صفحات دمو.
 * برای افزودن صفحه جدید:
 *   ۱) یک فایل در همین پوشه بسازید (مثلاً LoginPage.jsx) که یک کامپوننت default export کند.
 *   ۲) یک آیتم به آرایه زیر اضافه کنید.
 *
 * slug       → آدرس صفحه:  #/p/<slug>
 * title      → عنوان در منو
 * description→ توضیح کوتاه در منو (اختیاری)
 * tag        → برچسب کوچک روی کارت (اختیاری)
 */
export const pages = [
  {
    slug: 'wood-order',
    title: 'سفارش و قیمت‌دهی کابینت و کمد',
    description: 'فرم چندمرحله‌ای سفارش کارهای چوبی با پیش‌نمایش زنده و ریز قیمت لحظه‌ای.',
    tag: 'فرم سفارش',
    component: lazy(() => import('./woodOrder/index.jsx')),
  },
]

export const findPage = (slug) => pages.find((p) => p.slug === slug)
