import { DEFAULT_RATES, LAYOUTS } from './data.js'

const by = (list, id) => list.find((o) => o.id === id) || list[0]
const r1000 = (n) => Math.round(n / 1000) * 1000
const r100k = (n) => Math.round(n / 100_000) * 100_000
const fa = (n, d = 1) => Number(n).toLocaleString('fa-IR', { maximumFractionDigits: d })

/** اعمال نرخ‌های ویرایش‌شده روی نرخ‌نامه پایه. کلیدها: "group.id.field" یا "group.key" */
export function buildRates(overrides = {}) {
  const R = structuredClone(DEFAULT_RATES)
  for (const [path, value] of Object.entries(overrides)) {
    if (!Number.isFinite(value)) continue
    const [group, id, field] = path.split('.')
    if (Array.isArray(R[group])) {
      const item = R[group].find((o) => o.id === id)
      if (item && field) item[field] = value
    } else if (R[group] && id in R[group]) {
      R[group][id] = value
    }
  }
  return R
}

/** شمارش قطعات آشپزخانه بر اساس متراژ (میانگین عرض درب ۴۵ و یونیت کشو ۶۰ سانت) */
export function kitchenCounts(s, R) {
  const wh = by(R.wallHeight, s.wallHeight)
  const baseLen = s.base + s.island
  const drawerUnits = Math.min(s.drawerUnits, Math.floor(baseLen / 0.6))
  const baseDoors = Math.max(0, Math.round((baseLen - drawerUnits * 0.6) / 0.45))
  const wallDoors = Math.round(s.wall / 0.45) * wh.rows
  const tallDoors = s.tall * 2
  return {
    wh,
    drawerUnits,
    baseDoors,
    wallDoors,
    tallDoors,
    drawers: drawerUnits * 3,
    hinges: 2 * (baseDoors + wallDoors) + 5 * s.tall,
    pieces: baseDoors + wallDoors + tallDoors + drawerUnits * 3,
    // عرف بازار: هر یونیت ایستاده ۶۰ سانتی دو برابر متراژ حساب می‌شود
    meters: s.base + s.wall + s.island + s.tall * 1.2,
  }
}

/** شمارش درب و لولای کمد */
export function panelCounts(s) {
  const hasDoor = s.doorType !== 'none'
  const sliding = s.doorType === 'sliding'
  const isTv = s.product === 'tv'
  // درب MDF بلندتر از ۲۴۰ تاب برمی‌دارد؛ بالاکمدی جدا می‌شود
  const split = hasDoor && !sliding && !isTv && s.h > 240
  let cols = 0
  if (hasDoor) cols = sliding ? (s.w <= 200 ? 2 : s.w <= 320 ? 3 : 4) : Math.max(1, Math.round(s.w / 50))
  const doorH = isTv ? Math.min(45, s.h) : split ? 210 : s.h
  const perDoor = doorH <= 100 ? 2 : doorH <= 160 ? 3 : doorH <= 220 ? 4 : 5
  const hinges = sliding || !hasDoor ? 0 : cols * perDoor + (split ? cols * 2 : 0)
  const doors = cols * (split ? 2 : 1)
  const area = (s.w * s.h) / 10_000
  const doorArea = !hasDoor ? 0 : isTv ? (s.w * doorH) / 10_000 : area
  return { hasDoor, sliding, split, cols, doors, hinges, area, doorArea, doorH }
}

function kitchen(s, R, lines) {
  const c = kitchenCounts(s, R)
  const body = by(R.body, s.body)
  const door = by(R.door, s.door)
  const top = by(R.top, s.top)
  const hw = by(R.hardware, s.hardware)
  const handle = by(R.handle, s.handle)
  const corners = by(LAYOUTS, s.layout).corners

  const carcass =
    (s.base * R.carcass.base +
      s.island * R.carcass.island +
      s.wall * R.carcass.wall * c.wh.factor +
      s.tall * R.carcass.tall) *
      body.factor +
    corners * R.misc.corner
  lines.push({
    key: 'carcass',
    label: 'بدنه و ساخت',
    detail: `${body.label}${corners ? ` · ${fa(corners)} کنج` : ''}`,
    amount: carcass,
  })

  // سطح نما: زمینی ۷۲ سانت، ایستاده ۲۲۰ سانت، پشت جزیره هم‌جنس درب
  const frontArea = (s.base + s.island * 2) * 0.72 + s.wall * c.wh.h + s.tall * 0.6 * 2.2
  lines.push({
    key: 'door',
    label: 'درب‌ها و نما',
    detail: `${door.label} · ${fa(frontArea)} مترمربع`,
    amount: frontArea * door.price,
  })

  if (top.price > 0) {
    const topLen = s.base + s.island * 1.5 // جزیره عمق ۹۰
    const cuts = top.stone ? (s.cutSink ? 1 : 0) + (s.cutHob ? 1 : 0) : 0
    lines.push({
      key: 'top',
      label: 'صفحه کابینت',
      detail: `${top.label} · ${fa(topLen)} متر${cuts ? ` · ${fa(cuts)} برش` : ''}`,
      amount: topLen * top.price + cuts * R.misc.cutout,
    })
  }

  const bs = by(R.backsplash, s.backsplash)
  const bsRate = bs.factor ? top.price * bs.factor : bs.price
  if (bsRate > 0 && s.wall > 0)
    lines.push({ key: 'backsplash', label: 'بین‌کابینتی', detail: `${bs.label} · ${fa(s.wall)} متر`, amount: s.wall * bsRate })

  lines.push({
    key: 'hardware',
    label: 'یراق (لولا و ریل)',
    detail: `${hw.label} · ${fa(c.hinges)} لولا، ${fa(c.drawers)} کشو`,
    amount: c.hinges * hw.hinge + c.drawers * hw.drawer,
  })

  const handleQty = handle.unit === 'meter' ? s.base + s.island + s.wall : c.pieces
  lines.push({
    key: 'handle',
    label: 'دستگیره',
    detail: `${handle.label} · ${fa(handleQty)} ${handle.unit === 'meter' ? 'متر' : 'عدد'}`,
    amount: handleQty * handle.price,
  })

  const plinth = by(R.plinth, s.plinth)
  if (plinth.price > 0)
    lines.push({ key: 'plinth', label: 'پاخور', detail: plinth.label, amount: (s.base + s.island * 2) * plinth.price })

  const lights = R.light.filter((l) => s.lights.includes(l.id))
  if (lights.length) {
    const sum = lights.reduce(
      (t, l) => t + l.price * (l.unit === 'wall' ? s.wall : l.unit === 'base' ? s.base + s.island : 1),
      0,
    )
    lines.push({
      key: 'light',
      label: 'نورپردازی',
      detail: lights.map((l) => l.label).join('، '),
      amount: sum + R.misc.lightDriver,
    })
  }

  const acc = R.acc.filter((a) => s.acc[a.id] > 0)
  if (acc.length)
    lines.push({
      key: 'acc',
      label: 'اکسسوری',
      detail: acc.map((a) => (s.acc[a.id] > 1 ? `${a.label} ×${fa(s.acc[a.id])}` : a.label)).join('، '),
      amount: acc.reduce((t, a) => t + a.price * s.acc[a.id], 0),
    })

  const days = 10 + door.days + (top.stone ? 4 : 0) + (c.meters > 10 ? 5 : 0)
  return { qty: c.meters, unit: 'متر', installRate: R.misc.install, days, counts: c }
}

function panel(s, R, lines) {
  const c = panelCounts(s)
  const type = by(R.panel, s.product)
  const body = by(R.body, s.body)
  const door = by(R.door, s.door)
  const hw = by(R.hardware, s.hardware)
  const handle = by(R.handle, s.handle)

  // عمق فقط روی بدنه و طبقه‌ها اثر دارد، نه درب و پشت‌بند
  const depthF = Math.max(0.7, 1 + (0.55 * (s.d - type.depth)) / type.depth)
  lines.push({
    key: 'carcass',
    label: 'بدنه و ساخت',
    detail: `${body.label} · ${fa(c.area)} مترمربع · عمق ${fa(s.d)}`,
    amount: c.area * type.rate * body.factor * depthF,
  })

  if (c.hasDoor)
    lines.push({
      key: 'door',
      label: c.sliding ? 'درب‌های ریلی' : 'درب‌ها',
      detail: `${door.label} · ${fa(c.doors)} لنگه`,
      amount: c.doorArea * door.price * (c.sliding ? 1.1 : 1),
    })

  const hwAmount = c.hinges * hw.hinge + s.drawers * (hw.drawer + R.misc.drawerBox) + (c.sliding ? c.cols * hw.slide : 0)
  if (hwAmount > 0)
    lines.push({
      key: 'hardware',
      label: 'یراق و کشو',
      detail: [
        hw.label,
        c.sliding ? `${fa(c.cols)} مکانیزم ریلی` : c.hinges ? `${fa(c.hinges)} لولا` : '',
        s.drawers ? `${fa(s.drawers)} کشو` : '',
      ]
        .filter(Boolean)
        .join(' · '),
      amount: hwAmount,
    })

  // درب ریلی دستگیره توکار دارد و جدا حساب نمی‌شود
  const pieces = (c.sliding ? 0 : c.doors) + s.drawers
  const handleQty = handle.unit === 'meter' ? (pieces ? s.w / 100 : 0) : pieces
  if (handleQty > 0)
    lines.push({
      key: 'handle',
      label: 'دستگیره',
      detail: `${handle.label} · ${fa(handleQty)} ${handle.unit === 'meter' ? 'متر' : 'عدد'}`,
      amount: handleQty * handle.price,
    })

  if (s.backPanel16)
    lines.push({ key: 'back', label: 'پشت‌بند ۱۶ میل', detail: 'به‌جای فیبر ۳ میل', amount: c.area * R.misc.backPanel16 })
  if (s.toCeiling)
    lines.push({ key: 'filler', label: 'فیلر و تاج تا سقف', detail: `${fa(s.w / 100)} متر`, amount: (s.w / 100) * R.misc.filler })
  if (s.innerLight)
    lines.push({
      key: 'light',
      label: 'نور داخلی سنسوردار',
      detail: `${fa(s.w / 100)} متر LED`,
      amount: (s.w / 100) * R.misc.innerLight + R.misc.lightDriver,
    })

  if (s.product === 'wardrobe') {
    const acc = R.wacc.filter((a) => s.wacc[a.id] > 0)
    if (acc.length)
      lines.push({
        key: 'acc',
        label: 'اکسسوری داخل کمد',
        detail: acc.map((a) => (s.wacc[a.id] > 1 ? `${a.label} ×${fa(s.wacc[a.id])}` : a.label)).join('، '),
        amount: acc.reduce((t, a) => t + a.price * s.wacc[a.id], 0),
      })
  }

  const days = 8 + (c.hasDoor ? door.days : 0) + (c.area > 10 ? 4 : 0)
  return { qty: c.area, unit: 'مترمربع', installRate: R.misc.installPanel, days, counts: c }
}

/** محاسبه کامل برآورد قیمت */
export function estimate(s, R) {
  const lines = []
  const info = s.product === 'kitchen' ? kitchen(s, R, lines) : panel(s, R, lines)

  if (s.install)
    lines.push({ key: 'install', label: 'نصب', detail: `${fa(info.qty)} ${info.unit}`, amount: info.qty * info.installRate })
  if (s.demolition)
    lines.push({ key: 'demolition', label: 'دمونتاژ کار قدیمی', detail: '', amount: info.qty * R.misc.demolition })
  if (s.delivery) {
    const stairs = s.noElevator ? s.floor * R.misc.floor : 0
    lines.push({
      key: 'delivery',
      label: 'حمل',
      detail: stairs ? `با پله تا طبقه ${fa(s.floor)}` : 'داخل شهر',
      amount: R.misc.delivery + stairs,
    })
  }

  for (const l of lines) l.amount = r1000(l.amount)
  const subtotal = lines.reduce((t, l) => t + l.amount, 0)
  if (s.vat) lines.push({ key: 'vat', label: 'ارزش افزوده', detail: 'فاکتور رسمی', amount: r1000(subtotal * R.misc.vat) })

  const total = r100k(lines.reduce((t, l) => t + l.amount, 0))
  return {
    lines,
    total,
    low: r100k(total * 0.94),
    high: r100k(total * 1.08),
    perUnit: info.qty > 0 ? r100k(total / info.qty) : 0,
    qty: info.qty,
    unit: info.unit,
    days: info.days,
    deposit: r100k(total * 0.5),
    counts: info.counts,
  }
}

/** نکته‌های فنی بر اساس انتخاب‌های کاربر */
export function getTips(s, est) {
  const tips = []
  const warn = (text) => tips.push({ tone: 'warn', text })
  const info = (text) => tips.push({ tone: 'info', text })

  if (s.handle === 'push')
    info('دستگیره فشاری با لولای آرام‌بند هم‌زمان کار نمی‌کند؛ برای این درب‌ها لولای فنری مخصوص نصب می‌شود.')
  if (s.door === 'highgloss') info('هایگلاس به خط‌وخش حساس است؛ برای خانه‌های پررفت‌وآمد پلی‌گلس ماندگارتر است.')
  if (s.door === 'membrane' && s.product === 'kitchen')
    info('روکش ممبران کنار فر و گاز به حرارت حساس است؛ در این نقاط نوار محافظ حرارتی اجرا می‌شود.')

  if (s.product === 'kitchen') {
    if ((s.body === 'mdf' || s.body === 'pb') && !s.acc.sinkunit)
      warn('بدنه انتخابی ضدرطوبت نیست؛ دست‌کم «یونیت سینک ضدآب» را از اکسسوری‌ها اضافه کنید.')
    if (s.layout !== 'I' && s.layout !== 'G' && !s.acc.magic)
      info('چیدمان شما کنج دارد؛ با مجیک‌کرنر فضای کور کنج قابل استفاده می‌شود.')
    if (s.backsplash === 'same' && s.top === 'none') warn('بین‌کابینتی «هم‌جنس صفحه» بدون انتخاب صفحه قیمتی ندارد.')
    if (s.wallHeight === 'ceil') info('برای کابینت تا سقف، ارتفاع دقیق سقف و تراز آن در بازدید اندازه‌گیری می‌شود.')
    if (s.acc.pantry > 0 && s.tall === 0) warn('سوپر ریلی داخل یونیت ایستاده نصب می‌شود؛ حداقل یک یونیت ایستاده اضافه کنید.')
    if (s.acc.lift > est.counts.wallDoors) warn('تعداد جک بالابر از تعداد درب‌های دیواری بیشتر است.')
    if (s.top !== 'none' && s.top !== 'hpl' && s.base + s.island > 3)
      info('صفحه‌های سنگی بلندتر از حدود ۳ متر با یک درز ظریف اجرا می‌شوند.')
  } else {
    const c = est.counts
    if (s.product === 'wardrobe' && s.d < 55)
      warn(`عمق ${fa(s.d)} سانت برای آویز معمولی لباس کم است (حداقل ۵۵)؛ رگال به‌صورت کشویی روبه‌رو اجرا می‌شود.`)
    if (c.sliding && s.d < 62)
      warn('درب ریلی حدود ۸ تا ۱۰ سانت از عمق را می‌گیرد؛ عمق ۶۵ سانت برای این مدل پیشنهاد می‌شود.')
    if (c.split) info('درب‌های بلندتر از ۲۴۰ سانت تاب برمی‌دارند؛ کار به‌صورت کمد + بالاکمدی جدا ساخته می‌شود.')
    if (c.sliding && s.w / c.cols > 110) info('لنگه‌های ریلی پهن‌تر از ۱۱۰ سانت سنگین می‌شوند؛ مکانیزم ممتاز یا لوکس پیشنهاد می‌شود.')
    if (s.h > 270) warn('ارتفاع بیش از ۲۷۰ سانت از طول ورق استاندارد بیشتر است و بدنه دو تکه می‌شود.')
    if (s.product === 'bookshelf' && s.w / Math.max(1, Math.round(s.w / 90)) > 90)
      info('دهانه طبقه بیش از ۹۰ سانت زیر بار کتاب شکم می‌دهد؛ طبقه‌ها با ضخامت دوبل ساخته می‌شوند.')
    if (s.product === 'shoe' && s.d < 32) warn('برای کفش مردانه عمق حداقل ۳۲ سانت لازم است؛ طبقه‌ها مورب اجرا می‌شوند.')
  }
  return tips
}
