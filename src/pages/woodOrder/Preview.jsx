import { COLORS, TOP_COLORS } from './data.js'
import { kitchenCounts, panelCounts } from './pricing.js'
import { fa } from './ui.jsx'

const colorOf = (id) => (COLORS.find((c) => c.id === id) || COLORS[0]).hex
const STROKE = 'rgba(30,20,10,.32)'

/** یک نما (درب یا کشو) با جزئیات ظاهری متناسب با جنس درب */
function Front({ x, y, w, h, door, color, handle, drawer, side = 'r', hy = 'top' }) {
  if (w <= 0 || h <= 0) return null
  const glassy = door === 'glass' || door === 'mirror'
  const inset = Math.min(w, h) * 0.14
  const bar = Math.min(h * 0.3, 13)
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.5"
        fill={door === 'glass' ? '#bfdbe8' : door === 'mirror' ? '#dfe9ee' : color}
        fillOpacity={door === 'glass' ? 0.6 : 1}
        stroke={STROKE}
        strokeWidth=".8"
        style={{ transition: 'fill .5s' }}
      />
      {(door === 'membrane' || door === 'solid') && w > 12 && h > 12 && (
        <rect x={x + inset} y={y + inset} width={w - inset * 2} height={h - inset * 2} rx="1" fill="none" stroke="rgba(0,0,0,.2)" strokeWidth=".8" />
      )}
      {(door === 'veneer' || door === 'solid') &&
        [0.25, 0.5, 0.75].map((t) => (
          <path key={t} d={`M${x + 2} ${y + h * t} q${w / 4} ${-2} ${w / 2 - 2} 0 t${w / 2 - 2} 0`} fill="none" stroke="rgba(0,0,0,.13)" strokeWidth=".6" />
        ))}
      {(door === 'highgloss' || door === 'polyglass' || glassy) && (
        <polygon
          points={`${x + w * 0.25},${y} ${x + w * 0.55},${y} ${x + w * 0.3},${y + h} ${x},${y + h}`}
          fill="#fff"
          opacity={glassy ? 0.4 : 0.22}
        />
      )}
      {handle === 'classic' &&
        (drawer ? (
          <rect x={x + w / 2 - Math.min(w * 0.2, 9)} y={y + Math.min(3, h * 0.25)} width={Math.min(w * 0.4, 18)} height="1.6" rx=".8" fill="#2a2a2a" opacity=".75" />
        ) : (
          <rect
            x={side === 'r' ? x + w - 4 : x + 2.4}
            y={hy === 'top' ? y + 4 : hy === 'mid' ? y + h / 2 - bar / 2 : y + h - 4 - bar}
            width="1.6"
            height={bar}
            rx=".8"
            fill="#2a2a2a"
            opacity=".75"
          />
        ))}
    </g>
  )
}

const Label = ({ x, y, children, anchor = 'middle', ...rest }) => (
  <text x={x} y={y} textAnchor={anchor} direction="rtl" fontSize="11" fill="#78716c" fontFamily="inherit" {...rest}>
    {children}
  </text>
)

/** ردیفی از یونیت‌ها؛ هر یونیت یک یا دو درب، یا سه کشو */
function Run({ x, y, len, h, k, n, drawersFrom = Infinity, door, color, handle, hy }) {
  const w = (len * k) / n
  return Array.from({ length: n }, (_, i) => {
    const ux = x + i * w
    if (i >= drawersFrom)
      return [0.22, 0.39, 0.39].reduce(
        (acc, r, j) => {
          acc.out.push(<Front key={`${i}-${j}`} x={ux + 0.6} y={acc.y + 0.6} w={w - 1.2} h={h * r - 1.2} door={door} color={color} handle={handle} drawer />)
          acc.y += h * r
          return acc
        },
        { out: [], y },
      ).out
    if (len / n >= 0.5)
      return (
        <g key={i}>
          <Front x={ux + 0.6} y={y + 0.6} w={w / 2 - 0.9} h={h - 1.2} door={door} color={color} handle={handle} side="r" hy={hy} />
          <Front x={ux + w / 2 + 0.3} y={y + 0.6} w={w / 2 - 0.9} h={h - 1.2} door={door} color={color} handle={handle} side="l" hy={hy} />
        </g>
      )
    return <Front key={i} x={ux + 0.6} y={y + 0.6} w={w - 1.2} h={h - 1.2} door={door} color={color} handle={handle} side={i % 2 ? 'l' : 'r'} hy={hy} />
  })
}

export function KitchenPreview({ s, R }) {
  const c = kitchenCounts(s, R)
  const color = colorOf(s.color)
  const topColor = TOP_COLORS[s.top]
  const PL = 0.1
  const BASE = 0.72
  const COUNTER = 0.86
  const WB = 1.45
  const wallTop = WB + c.wh.h
  const tallW = s.tall * 0.6
  const run = Math.max(s.base, s.wall, 0.6)
  const gap = s.island > 0 ? 0.5 : 0
  const L = tallW + run + gap + s.island
  const k = Math.min(540 / L, 232 / wallTop, 105)
  const floor = 262
  const x0 = (600 - L * k) / 2
  const X = (m) => x0 + m * k
  const Y = (m) => floor - m * k
  const has = (id) => s.lights.includes(id)

  const nB = Math.max(1, Math.round(s.base / 0.6))
  const islandDrawers = s.island > 0 ? Math.min(c.drawerUnits, 1) : 0
  const baseDrawers = Math.min(nB, c.drawerUnits - islandDrawers)
  const nW = Math.max(1, Math.round(s.wall / 0.6))
  const nI = Math.max(1, Math.round(s.island / 0.6))
  const plinthColor = s.plinth === 'alu' ? '#b9bdc3' : s.plinth === 'mdf' ? color : '#3a3a3a'
  const topH = Math.max(3, 0.04 * k)
  const modW = (s.base * k) / nB
  const sinkX = X(tallW) + modW * (Math.floor((nB - 1) / 3) + 0.5)
  const hobX = X(tallW) + modW * (Math.floor(((nB - 1) * 2) / 3) + 0.5)

  return (
    <svg viewBox="0 0 600 300" className="h-auto w-full" role="img" aria-label="پیش‌نمایش نمای کابینت">
      <defs>
        <linearGradient id="wo-down" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="wo-up" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height={floor} fill="#f3ede3" />
      <rect x="0" y={floor} width="600" height="38" fill="#e2d8c8" />

      {/* بین‌کابینتی */}
      {s.backsplash !== 'none' && s.wall > 0 && (
        <rect
          x={X(tallW)}
          y={Y(WB)}
          width={Math.min(s.wall, s.base) * k}
          height={(WB - COUNTER) * k}
          fill={s.backsplash === 'glass' ? '#9cc9c0' : topColor === 'transparent' ? '#ddd' : topColor}
          opacity=".7"
          style={{ transition: 'fill .5s' }}
        />
      )}

      {/* نورها */}
      <rect x={X(tallW)} y={Y(WB)} width={s.wall * k} height={(WB - COUNTER) * k} fill="url(#wo-down)" style={{ opacity: has('under') ? 1 : 0, transition: 'opacity .6s' }} />
      <rect x={X(tallW)} y={Y(wallTop) - 26} width={s.wall * k} height="26" fill="url(#wo-up)" style={{ opacity: has('top') ? 1 : 0, transition: 'opacity .6s' }} />
      <ellipse cx={X(tallW + s.base / 2)} cy={floor + 3} rx={(s.base * k) / 2} ry="7" fill="#ffd98a" style={{ opacity: has('plinth') ? 0.85 : 0, transition: 'opacity .6s' }} />

      {/* ایستاده */}
      {Array.from({ length: s.tall }, (_, i) => (
        <g key={i}>
          <rect x={X(i * 0.6) + 3} y={Y(PL)} width={0.6 * k - 6} height={PL * k} fill={plinthColor} />
          <Front x={X(i * 0.6) + 0.6} y={Y(1.4) + 0.6} w={0.6 * k - 1.2} h={(1.4 - PL) * k - 1.2} door={s.door} color={color} handle={s.handle} side={i % 2 ? 'l' : 'r'} hy="top" />
          <Front x={X(i * 0.6) + 0.6} y={Y(wallTop) + 0.6} w={0.6 * k - 1.2} h={(wallTop - 1.4) * k - 1.2} door={s.door} color={color} handle={s.handle} side={i % 2 ? 'l' : 'r'} hy="bottom" />
        </g>
      ))}

      {/* زمینی */}
      <rect x={X(tallW) + 3} y={Y(PL)} width={s.base * k - 6} height={PL * k} fill={plinthColor} style={{ transition: 'fill .5s' }} />
      <Run x={X(tallW)} y={Y(PL + BASE)} len={s.base} h={BASE * k} k={k} n={nB} drawersFrom={nB - baseDrawers} door={s.door} color={color} handle={s.handle} hy="top" />
      {s.handle === 'gola' && <rect x={X(tallW)} y={Y(PL + BASE)} width={s.base * k} height="2.2" fill="#1f1f1f" opacity=".7" />}
      {s.top !== 'none' ? (
        <rect x={X(tallW) - 2} y={Y(PL + BASE) - topH} width={s.base * k + 4} height={topH} rx="1" fill={topColor} stroke={STROKE} strokeWidth=".6" style={{ transition: 'fill .5s' }} />
      ) : (
        <rect x={X(tallW)} y={Y(PL + BASE) - topH} width={s.base * k} height={topH} fill="none" stroke="#a8a29e" strokeDasharray="4 3" />
      )}
      {/* شیر و گاز */}
      {s.base >= 1.2 && (
        <path d={`M${sinkX} ${Y(PL + BASE) - topH} v${-0.2 * k} q0 ${-0.06 * k} ${0.08 * k} ${-0.06 * k}`} fill="none" stroke="#8a8f94" strokeWidth="1.8" strokeLinecap="round" />
      )}
      {nB >= 3 && (
        <g fill="#2b2b2b" opacity=".8">
          <rect x={hobX - 0.13 * k} y={Y(PL + BASE) - topH - 2.5} width={0.1 * k} height="2.5" rx="1" />
          <rect x={hobX + 0.03 * k} y={Y(PL + BASE) - topH - 2.5} width={0.1 * k} height="2.5" rx="1" />
        </g>
      )}

      {/* دیواری */}
      {s.wall > 0 &&
        (c.wh.rows === 2 ? (
          <>
            <Run x={X(tallW)} y={Y(WB + 0.8)} len={s.wall} h={0.8 * k} k={k} n={nW} door={s.door} color={color} handle={s.handle} hy="bottom" />
            <Run x={X(tallW)} y={Y(wallTop)} len={s.wall} h={0.4 * k} k={k} n={nW} door={s.door} color={color} handle={s.handle === 'classic' ? 'none' : s.handle} hy="bottom" />
          </>
        ) : (
          <Run x={X(tallW)} y={Y(wallTop)} len={s.wall} h={c.wh.h * k} k={k} n={nW} door={s.door} color={color} handle={s.handle} hy="bottom" />
        ))}
      {s.handle === 'gola' && s.wall > 0 && <rect x={X(tallW)} y={Y(WB) - 2.2} width={s.wall * k} height="2.2" fill="#1f1f1f" opacity=".7" />}

      {/* جزیره */}
      {s.island > 0 && (
        <g>
          <rect x={X(tallW + run + gap) + 3} y={Y(PL)} width={s.island * k - 6} height={PL * k} fill={plinthColor} />
          <Run x={X(tallW + run + gap)} y={Y(PL + BASE)} len={s.island} h={BASE * k} k={k} n={nI} drawersFrom={nI - islandDrawers} door={s.door} color={color} handle={s.handle} hy="top" />
          <rect x={X(tallW + run + gap) - 6} y={Y(PL + BASE) - topH} width={s.island * k + 12} height={topH} rx="1" fill={s.top === 'none' ? '#cfc8bd' : topColor} stroke={STROKE} strokeWidth=".6" />
          <Label x={X(tallW + run + gap + s.island / 2)} y={Y(PL + BASE) - topH - 8}>
            جزیره {fa(s.island, 1)} متر
          </Label>
        </g>
      )}

      <Label x={X(tallW + s.base / 2)} y={floor + 22}>
        زمینی {fa(s.base, 1)} متر
      </Label>
      {s.wall > 0 && (
        <Label x={X(tallW + s.wall / 2)} y={Math.max(12, Y(wallTop) - 7)}>
          دیواری {fa(s.wall, 1)} متر
        </Label>
      )}
      {s.tall > 0 && (
        <Label x={X(tallW / 2)} y={floor + 22}>
          {fa(s.tall)} ایستاده
        </Label>
      )}
    </svg>
  )
}

function Inside({ s, x, y, W, H, k }) {
  const nCols = Math.max(1, Math.round(s.w / 90))
  const cw = W / nCols
  const line = { stroke: '#a08a6c', strokeWidth: 1.4 }
  const out = []
  let drawersLeft = s.drawers
  for (let i = 0; i < nCols; i++) {
    const cx = x + i * cw
    if (i > 0) out.push(<line key={`d${i}`} x1={cx} y1={y} x2={cx} y2={y + H} {...line} />)
    const nd = Math.min(drawersLeft, 4)
    drawersLeft -= nd
    const dh = 20 * k
    for (let j = 0; j < nd; j++)
      out.push(
        <g key={`dr${i}-${j}`}>
          <rect x={cx + 3} y={y + H - (j + 1) * dh + 1} width={cw - 6} height={dh - 2} rx="1" fill="#e4d6bf" stroke="#a08a6c" strokeWidth=".8" />
          <rect x={cx + cw / 2 - 5} y={y + H - (j + 1) * dh + 4} width="10" height="1.5" fill="#6b5a45" />
        </g>,
      )
    const bottom = y + H - nd * dh
    if (s.product === 'wardrobe' && i % 2 === 0 && s.h > 120) {
      const shelfY = y + 32 * k
      out.push(<line key={`s${i}`} x1={cx} y1={shelfY} x2={cx + cw} y2={shelfY} {...line} />)
      out.push(<line key={`r${i}`} x1={cx + 4} y1={shelfY + 7 * k} x2={cx + cw - 4} y2={shelfY + 7 * k} stroke="#8a8f94" strokeWidth="2" strokeLinecap="round" />)
      const hang = Math.min(95 * k, bottom - shelfY - 12 * k)
      for (let h = 0; h < Math.max(2, Math.floor(cw / 13)); h++) {
        const hx = cx + 8 + h * ((cw - 16) / Math.max(1, Math.floor(cw / 13) - 1))
        out.push(
          <rect key={`h${i}-${h}`} x={hx - 2.5} y={shelfY + 8 * k} width="5" height={Math.max(0, hang * (0.7 + ((h * 7) % 3) * 0.15))} rx="2" fill={['#c97b63', '#5b7a8c', '#d9b65c', '#6f8f72'][h % 4]} opacity=".75" />,
        )
      }
    } else {
      const stepCm = s.product === 'shoe' ? 20 : s.product === 'bookshelf' ? 33 : 35
      for (let sy = y + stepCm * k; sy < bottom - 8; sy += stepCm * k)
        out.push(<line key={`sh${i}-${sy}`} x1={cx} y1={sy} x2={cx + cw} y2={s.product === 'shoe' ? sy + 3 : sy} {...line} />)
    }
  }
  return out
}

export function PanelPreview({ s, open }) {
  const c = panelCounts(s)
  const color = colorOf(s.color)
  const k = Math.min(390 / s.w, 228 / s.h)
  const W = s.w * k
  const H = s.h * k
  const floor = 262
  const x = (600 - W) / 2 + 18
  const y = floor - H
  const isTv = s.product === 'tv'
  const showInside = open || !c.hasDoor
  const dw = c.cols ? W / c.cols : 0
  const doorTop = isTv ? floor - c.doorH * k : c.split ? floor - 210 * k : y
  const anim = { transformBox: 'fill-box', transition: 'transform .7s cubic-bezier(.6,.05,.2,1)' }
  const personH = 175 * k

  return (
    <svg viewBox="0 0 600 300" className="h-auto w-full" role="img" aria-label="پیش‌نمایش نمای کار">
      <rect x="0" y="0" width="600" height={floor} fill="#f3ede3" />
      <rect x="0" y={floor} width="600" height="38" fill="#e2d8c8" />

      {/* مقیاس انسانی ۱۷۵ سانت */}
      <g fill="#57493a" opacity=".2" transform={`translate(${x - 34 - personH * 0.12}, ${floor - personH})`}>
        <circle cx={personH * 0.12} cy={personH * 0.07} r={personH * 0.065} />
        <rect x="0" y={personH * 0.15} width={personH * 0.24} height={personH * 0.85} rx={personH * 0.1} />
      </g>

      {/* بدنه */}
      <rect x={x} y={y} width={W} height={H} rx="2" fill={isTv ? color : '#efe6d5'} fillOpacity={isTv ? 0.35 : 1} stroke="#8c7558" strokeWidth="2" style={{ transition: 'fill .5s' }} />

      {isTv ? (
        <>
          {s.h >= 110 && <rect x={x + W / 2 - Math.min(W * 0.28, 65 * k)} y={y + Math.max(8, (H - c.doorH * k) * 0.22)} width={Math.min(W * 0.56, 130 * k)} height={Math.min(W * 0.56, 130 * k) * 0.56} rx="3" fill="#1c1c1f" />}
          {s.h >= 160 && <rect x={x} y={y} width={W} height={28 * k} fill="#efe6d5" stroke="#8c7558" strokeWidth="1.2" />}
          <rect x={x} y={doorTop} width={W} height={c.doorH * k} fill="#efe6d5" stroke="#8c7558" strokeWidth="1.2" />
        </>
      ) : (
        <Inside s={s} x={x} y={y} W={W} H={H} k={k} />
      )}

      <rect x={x} y={y} width={W} height={H} fill="#ffd98a" style={{ opacity: s.innerLight && showInside ? 0.28 : 0, transition: 'opacity .6s', pointerEvents: 'none' }} />

      {/* درب‌ها */}
      {Array.from({ length: c.cols }, (_, i) => {
        const dx = x + i * dw
        const style = c.sliding
          ? { ...anim, transform: showInside && i === 0 ? `translateX(${dw * 0.92}px)` : 'none' }
          : { ...anim, transformOrigin: i % 2 === 0 ? 'left center' : 'right center', transform: showInside ? 'scaleX(.1)' : 'none' }
        return (
          <g key={`${c.cols}-${i}`} style={style}>
            <Front x={dx + 0.8} y={doorTop + 0.8} w={dw - 1.6} h={floor - doorTop - 1.6} door={s.door} color={color} handle={c.sliding ? 'none' : s.handle} side={i % 2 === 0 ? 'r' : 'l'} hy={isTv ? 'top' : 'mid'} />
            {c.split && <Front x={dx + 0.8} y={y + 0.8} w={dw - 1.6} h={doorTop - y - 1.6} door={s.door} color={color} handle={s.handle} side={i % 2 === 0 ? 'r' : 'l'} hy="bottom" />}
            {c.sliding && <rect x={dx + (i % 2 === 0 ? dw - 7 : 4)} y={doorTop + (floor - doorTop) / 2 - 9} width="3" height="18" rx="1.5" fill="#2a2a2a" opacity=".55" />}
          </g>
        )
      })}

      {/* اندازه‌ها */}
      <g stroke="#a8a29e" strokeWidth="1">
        <path d={`M${x} ${floor + 10} h${W} M${x} ${floor + 6} v8 M${x + W} ${floor + 6} v8`} />
        <path d={`M${x + W + 12} ${y} v${H} M${x + W + 8} ${y} h8 M${x + W + 8} ${floor} h8`} />
      </g>
      <Label x={x + W / 2} y={floor + 27}>
        عرض {fa(s.w)} سانت
      </Label>
      <Label x={x + W + 20} y={y + H / 2} anchor="end">
        ارتفاع {fa(s.h)}
      </Label>
      <Label x={x + W + 20} y={y + H / 2 + 16} anchor="end">
        عمق {fa(s.d)}
      </Label>
    </svg>
  )
}
