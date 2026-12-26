// ───────────────────────────────────────────────────────────────
// نرخ‌نامه پایه (تومان). همه اعداد از «پنل نرخ‌ها» داخل صفحه هم قابل ویرایش‌اند
// و در localStorage مرورگر ذخیره می‌شوند.
// ───────────────────────────────────────────────────────────────
export const DEFAULT_RATES = {
  // بدنه کابینت آشپزخانه: برش، لبه‌چسبان، مونتاژ، پشت‌بند و طبقه — هر متر طول (ایستاده: هر یونیت ۶۰ سانتی)
  carcass: { base: 4_200_000, wall: 3_400_000, tall: 7_800_000, island: 5_400_000 },

  // بدنه کمد و سایر کارها — هر مترمربع نما در عمق مرجع
  panel: [
    { id: 'wardrobe', label: 'کمد لباس', rate: 3_400_000, depth: 60 },
    { id: 'tv', label: 'میز و دیوارکوب تلویزیون', rate: 2_600_000, depth: 40 },
    { id: 'shoe', label: 'جاکفشی', rate: 3_000_000, depth: 35 },
    { id: 'bookshelf', label: 'کتابخانه', rate: 2_400_000, depth: 30 },
  ],

  body: [
    { id: 'pb', label: 'نئوپان ملامینه', desc: 'اقتصادی، مناسب فضاهای خشک', factor: 0.86 },
    { id: 'mdf', label: 'MDF ملامینه ۱۶ میل', desc: 'انتخاب رایج و استاندارد بازار', factor: 1 },
    { id: 'hmr', label: 'MDF ضدرطوبت (مغز سبز)', desc: 'مقاوم به رطوبت؛ مناسب آشپزخانه', factor: 1.18 },
    { id: 'ply', label: 'پلای‌وود (چندلا) روکش‌دار', desc: 'بسیار مقاوم و ماندگار؛ رده لوکس', factor: 1.85 },
  ],

  wallHeight: [
    { id: '70', label: '۷۰ سانت', h: 0.7, rows: 1, factor: 1 },
    { id: '90', label: '۹۰ سانت', h: 0.9, rows: 1, factor: 1.22 },
    { id: 'ceil', label: 'تا سقف (دو ردیف)', h: 1.2, rows: 2, factor: 1.68 },
  ],

  // درب — هر مترمربع نما.  days = روز کاری اضافه برای ساخت
  door: [
    { id: 'melamine', label: 'ملامینه', desc: 'مات، مقاوم و مقرون‌به‌صرفه', price: 1_600_000, days: 0 },
    { id: 'highgloss', label: 'هایگلاس', desc: 'براق و آینه‌ای، تمیزکاری آسان', price: 3_200_000, days: 3 },
    { id: 'membrane', label: 'ممبران (وکیوم)', desc: 'امکان ابزار و قاب روی درب', price: 3_900_000, days: 10 },
    { id: 'polyglass', label: 'پلی‌گلس / اکریلیک', desc: 'براقیت شیشه‌ای، ضدخش‌تر از هایگلاس', price: 4_600_000, days: 5 },
    { id: 'glass', label: 'شیشه با فریم آلومینیوم', desc: 'مدرن؛ برای ویترین و درب‌های شاخص', price: 5_600_000, days: 7 },
    { id: 'mirror', label: 'آینه', desc: 'درب آینه‌ای قدی برای کمد', price: 4_200_000, days: 5, only: 'wardrobe' },
    { id: 'veneer', label: 'روکش چوب طبیعی', desc: 'بافت واقعی چوب با رنگ پلی‌استر', price: 6_800_000, days: 15 },
    { id: 'lacquer', label: 'رنگ پلی‌اورتان (لاکی)', desc: 'هر رنگ دلخواه، مات یا براق', price: 7_800_000, days: 18 },
    { id: 'solid', label: 'چوب ماسیف', desc: 'راش یا بلوط؛ کلاسیک و همیشگی', price: 11_500_000, days: 20 },
  ],

  // صفحه — هر متر طول با عمق ۶۰ (با نصب)
  top: [
    { id: 'none', label: 'بدون صفحه', desc: 'صفحه را خودم تهیه می‌کنم', price: 0 },
    { id: 'hpl', label: 'صفحه HPL (پست‌فرمینگ)', desc: 'اقتصادی و سبک', price: 2_300_000 },
    { id: 'granite', label: 'سنگ گرانیت', desc: 'طبیعی و مقاوم به حرارت', price: 7_000_000, stone: true },
    { id: 'corian', label: 'کورین', desc: 'یکپارچه و بدون درز، قابل ترمیم', price: 9_500_000, stone: true },
    { id: 'quartz', label: 'کوارتز', desc: 'ضدلک و ضدخش؛ محبوب‌ترین لوکس', price: 12_500_000, stone: true },
    { id: 'ceramic', label: 'سرامیک اسلب', desc: 'مقاوم‌ترین سطح در برابر حرارت و خش', price: 17_000_000, stone: true },
  ],

  // بین‌کابینتی — هر متر طول.  factor یعنی ضریبی از نرخ صفحه انتخابی
  backsplash: [
    { id: 'none', label: 'ندارد', desc: 'کاشی یا دیوار موجود', price: 0 },
    { id: 'glass', label: 'شیشه رنگی سکوریت', desc: 'یک‌تکه و قابل شستشو', price: 3_600_000 },
    { id: 'same', label: 'هم‌جنس صفحه', desc: 'ادامه صفحه روی دیوار', price: 0, factor: 0.6 },
  ],

  hardware: [
    { id: 'eco', label: 'اقتصادی', desc: 'لولا معمولی + ریل ساچمه‌ای', hinge: 45_000, drawer: 350_000, slide: 1_200_000 },
    { id: 'std', label: 'استاندارد', desc: 'لولا و ریل آرام‌بند ایرانی', hinge: 110_000, drawer: 900_000, slide: 2_400_000 },
    { id: 'pro', label: 'ممتاز', desc: 'برند ترک؛ کشو تاندم‌باکس', hinge: 220_000, drawer: 2_200_000, slide: 4_500_000 },
    { id: 'lux', label: 'لوکس اروپایی', desc: 'بلوم / هتیش؛ گارانتی مادام‌العمر', hinge: 480_000, drawer: 5_500_000, slide: 9_000_000 },
  ],

  handle: [
    { id: 'classic', label: 'دستگیره روکار', desc: 'استیل یا آلومینیوم', price: 130_000, unit: 'piece' },
    { id: 'cnc', label: 'انگشتی (CNC روی درب)', desc: 'بدون دستگیره، برش روی لبه درب', price: 170_000, unit: 'piece' },
    { id: 'gola', label: 'مخفی پروفیلی (گولا)', desc: 'خط افقی مدرن و بدون دستگیره', price: 680_000, unit: 'meter' },
    { id: 'push', label: 'فشاری (Push-Open)', desc: 'نمای کاملاً تخت', price: 280_000, unit: 'piece' },
  ],

  // پاخور — مابه‌التفاوت هر متر
  plinth: [
    { id: 'pvc', label: 'PVC', desc: 'ضدآب؛ داخل قیمت پایه', price: 0 },
    { id: 'mdf', label: 'همرنگ درب', desc: 'یکدست با نمای کابینت', price: 190_000 },
    { id: 'alu', label: 'آلومینیوم', desc: 'ضدآب و ماندگار', price: 280_000 },
  ],

  light: [
    { id: 'under', label: 'نور زیر کابینت', desc: 'پروفیل LED توکار روی سطح کار', price: 680_000, unit: 'wall' },
    { id: 'top', label: 'نور مخفی بالای کابینت', desc: 'نور غیرمستقیم رو به سقف', price: 520_000, unit: 'wall' },
    { id: 'plinth', label: 'نور پاخور', desc: 'حس معلق بودن کابینت', price: 480_000, unit: 'base' },
    { id: 'sensor', label: 'سنسور لمسی / حرکتی', desc: 'روشن شدن با حرکت دست', price: 1_400_000, unit: 'fixed' },
  ],

  acc: [
    { id: 'sinkunit', label: 'یونیت سینک ضدآب', desc: 'کفی آلومینیوم زیر سینک', price: 1_600_000, max: 1 },
    { id: 'cutlery', label: 'جاقاشقی و نظم‌دهنده', desc: 'داخل کشو', price: 1_300_000 },
    { id: 'spice', label: 'سبد جاادویه ریلی', desc: 'کنار گاز', price: 4_600_000 },
    { id: 'bin', label: 'سطل زباله ریلی', desc: 'زیر سینک', price: 3_600_000 },
    { id: 'pots', label: 'سبد قابلمه ریلی', desc: '', price: 3_400_000 },
    { id: 'dish', label: 'آبچکان استیل', desc: 'داخل کابینت دیواری', price: 2_900_000 },
    { id: 'lift', label: 'جک درب بالابر', desc: 'هر درب دیواری', price: 1_900_000 },
    { id: 'magic', label: 'مجیک‌کرنر', desc: 'استفاده کامل از کنج', price: 14_500_000 },
    { id: 'pantry', label: 'سوپر ریلی', desc: 'برای یونیت ایستاده', price: 19_000_000 },
  ],

  wacc: [
    { id: 'pants', label: 'شلوارآویز ریلی', desc: '', price: 2_900_000 },
    { id: 'tie', label: 'جاکراواتی و اکسسوری', desc: '', price: 1_900_000 },
    { id: 'lift', label: 'رگال آسانسوری', desc: 'دسترسی به ارتفاع بالا', price: 4_800_000 },
    { id: 'mirror', label: 'آینه ریلی داخل کمد', desc: '', price: 3_200_000 },
    { id: 'shoes', label: 'جاکفشی ریلی', desc: '', price: 2_600_000 },
    { id: 'basket', label: 'سبد لباس ریلی', desc: '', price: 2_400_000 },
  ],

  misc: {
    corner: 1_600_000,
    cutout: 850_000,
    install: 620_000,
    installPanel: 460_000,
    demolition: 380_000,
    delivery: 2_500_000,
    floor: 350_000,
    backPanel16: 720_000,
    filler: 900_000,
    drawerBox: 1_100_000,
    innerLight: 720_000,
    lightDriver: 900_000,
    vat: 0.1,
  },
}

// ساختار پنل ویرایش نرخ‌ها
export const RATE_EDITOR = [
  {
    group: 'carcass',
    title: 'بدنه کابینت آشپزخانه (تومان)',
    labels: { base: 'زمینی — هر متر', wall: 'دیواری ۷۰ — هر متر', tall: 'ایستاده — هر یونیت ۶۰', island: 'جزیره — هر متر' },
  },
  { group: 'panel', title: 'بدنه کمد و سایر (تومان / مترمربع نما)', field: 'rate' },
  { group: 'body', title: 'ضریب جنس بدنه', field: 'factor' },
  { group: 'wallHeight', title: 'ضریب ارتفاع کابینت دیواری', field: 'factor' },
  { group: 'door', title: 'درب (تومان / مترمربع)', field: 'price' },
  { group: 'top', title: 'صفحه کابینت (تومان / متر طول)', field: 'price' },
  { group: 'hardware', title: 'لولا (تومان / عدد)', field: 'hinge' },
  { group: 'hardware', title: 'ریل کشو (تومان / کشو)', field: 'drawer' },
  { group: 'hardware', title: 'مکانیزم درب ریلی (تومان / لنگه)', field: 'slide' },
  { group: 'handle', title: 'دستگیره (تومان / عدد یا متر)', field: 'price' },
  { group: 'plinth', title: 'پاخور — مابه‌التفاوت (تومان / متر)', field: 'price' },
  { group: 'light', title: 'نورپردازی (تومان / متر یا ثابت)', field: 'price' },
  { group: 'acc', title: 'اکسسوری آشپزخانه (تومان / عدد)', field: 'price' },
  { group: 'wacc', title: 'اکسسوری کمد (تومان / عدد)', field: 'price' },
  {
    group: 'misc',
    title: 'خدمات و سایر (تومان)',
    labels: {
      corner: 'اجرای کنج — هر کنج',
      cutout: 'برش سینک/گاز روی صفحه',
      install: 'نصب کابینت — هر متر',
      installPanel: 'نصب کمد — هر مترمربع',
      demolition: 'دمونتاژ — هر متر',
      delivery: 'حمل داخل شهر',
      floor: 'حمل با پله — هر طبقه',
      backPanel16: 'پشت‌بند ۱۶ میل — مترمربع',
      filler: 'فیلر و تاج تا سقف — متر',
      drawerBox: 'ساخت جعبه کشو (کمد)',
      innerLight: 'نور داخل کمد — متر',
      lightDriver: 'ترانس و سیم‌کشی نور',
      vat: 'ارزش افزوده (ضریب، مثلاً 0.1)',
    },
  },
]

export const PRODUCTS = [
  { id: 'kitchen', label: 'کابینت آشپزخانه', desc: 'زمینی، دیواری، ایستاده و جزیره' },
  {
    id: 'wardrobe',
    label: 'کمد لباس / دیواری',
    desc: 'لولایی، ریلی یا اتاق لباس',
    defaults: { w: 300, h: 240, d: 60, doorType: 'hinged', drawers: 3 },
  },
  {
    id: 'tv',
    label: 'میز و دیوارکوب TV',
    desc: 'باکس، قفسه و پنل پشت تلویزیون',
    defaults: { w: 240, h: 180, d: 40, doorType: 'hinged', drawers: 2 },
  },
  {
    id: 'shoe',
    label: 'جاکفشی',
    desc: 'ورودی منزل، ایستاده یا کنسول',
    defaults: { w: 120, h: 120, d: 35, doorType: 'hinged', drawers: 0 },
  },
  {
    id: 'bookshelf',
    label: 'کتابخانه',
    desc: 'قفسه باز یا درب‌دار',
    defaults: { w: 180, h: 220, d: 30, doorType: 'none', drawers: 0 },
  },
]

export const LAYOUTS = [
  { id: 'I', label: 'خطی', corners: 0 },
  { id: 'L', label: 'L شکل', corners: 1 },
  { id: 'U', label: 'U شکل', corners: 2 },
  { id: 'G', label: 'دوطرفه', corners: 0 },
]

export const KITCHEN_SIZES = [
  { label: 'کوچک', hint: '۵ متر', patch: { base: 3, wall: 2, tall: 0, island: 0, layout: 'I' } },
  { label: 'متوسط', hint: '۸ متر', patch: { base: 4.5, wall: 3.5, tall: 0, island: 0, layout: 'L' } },
  { label: 'بزرگ', hint: '۱۲ متر', patch: { base: 6, wall: 4.8, tall: 1, island: 0, layout: 'U' } },
  { label: 'با جزیره', hint: '۱۵ متر', patch: { base: 6.5, wall: 5, tall: 1, island: 2.3, layout: 'L' } },
]

export const DOOR_TYPES = [
  { id: 'hinged', label: 'لولایی', desc: 'دسترسی کامل، آب‌بندی بهتر' },
  { id: 'sliding', label: 'ریلی (کشویی)', desc: 'بدون نیاز به فضای بازشو' },
  { id: 'none', label: 'بدون درب', desc: 'قفسه باز / اتاق لباس' },
]

export const COLORS = [
  { id: 'white', label: 'سفید', hex: '#f4f1ea' },
  { id: 'cream', label: 'کرم', hex: '#e6d8bd' },
  { id: 'gray', label: 'طوسی', hex: '#9da3a8' },
  { id: 'anthracite', label: 'ذغالی', hex: '#3d4147' },
  { id: 'oak', label: 'بلوط روشن', hex: '#c79f72' },
  { id: 'walnut', label: 'گردویی', hex: '#6f4b33' },
  { id: 'green', label: 'سبز یشمی', hex: '#52705f' },
  { id: 'navy', label: 'سرمه‌ای', hex: '#31415f' },
]

export const TOP_COLORS = {
  none: 'transparent',
  hpl: '#b7a58e',
  granite: '#45464b',
  corian: '#f2f0ea',
  quartz: '#dedad2',
  ceramic: '#2b2b2e',
}

export const PRESETS = [
  {
    id: 'eco',
    label: 'اقتصادی',
    desc: 'ملامینه، یراق معمولی',
    patch: { body: 'pb', door: 'melamine', top: 'hpl', hardware: 'eco', handle: 'classic' },
  },
  {
    id: 'std',
    label: 'استاندارد',
    desc: 'هایگلاس، آرام‌بند، گرانیت',
    patch: { body: 'mdf', door: 'highgloss', top: 'granite', hardware: 'std', handle: 'classic' },
  },
  {
    id: 'lux',
    label: 'لوکس',
    desc: 'لاکی، یراق اروپایی، کوارتز',
    patch: { body: 'hmr', door: 'lacquer', top: 'quartz', hardware: 'lux', handle: 'gola' },
  },
]

export const INITIAL_STATE = {
  product: 'kitchen',
  // آشپزخانه
  layout: 'L',
  base: 4.5,
  wall: 3.5,
  tall: 0,
  island: 0,
  wallHeight: '70',
  drawerUnits: 2,
  top: 'granite',
  backsplash: 'none',
  plinth: 'pvc',
  lights: [],
  acc: {},
  cutSink: true,
  cutHob: true,
  // کمد و سایر
  w: 300,
  h: 240,
  d: 60,
  doorType: 'hinged',
  drawers: 3,
  backPanel16: false,
  toCeiling: false,
  innerLight: false,
  wacc: {},
  // مشترک
  body: 'mdf',
  door: 'highgloss',
  color: 'white',
  hardware: 'std',
  handle: 'classic',
  // خدمات
  install: true,
  delivery: true,
  demolition: false,
  noElevator: false,
  floor: 1,
  vat: false,
}
