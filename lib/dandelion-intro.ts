// Dandelion intro: a dandelion drawn in dots that, on tap, blows apart and
// settles onto the homepage text underneath it.
//
// Sequence (first time in a visit)
// - The dandelion fades in. Half a second later a quote rises in below it,
//   line by line, then its attribution. After a reading pause the
//   attribution crossfades into the "Tap anywhere" hint in the same line.
// - On tap the dandelion blows apart onto the page text while the quote
//   fades out and down. A tap at any point skips ahead to this.
// - Later loads in the same visit skip the quote and show the hint.
//
// How it works
// - The dandelion is a sphere of seed filaments in 3D, projected to 2D every
//   frame so it can turn slowly.
// - The targets are the real homepage text. Every word in the first screen is
//   drawn onto a hidden canvas in the same font and place, and dots are picked
//   from its inked pixels with a minimum spacing, so coverage is even.
// - Both sets are sorted left to right and paired. On tap, each dot travels a
//   wind-bent curve to its target, seed tips first and the stem last.
// - The page is never faded with opacity (browsers redraw text when a fade
//   ends, which pops). The canvas paints the page background as a cover and
//   fades that instead, uncovering the text under the dots, then the dots
//   shrink and fade into it.

type Kind = "seed" | "stem" | "core" | "stalk"
type Tone = "fg" | "m" | "l"
type Seed = {
  v?: [number, number, number]
  s?: [number, number]
  kind: Kind
  tip: number
  x0?: number
}
type Target = [number, number, Tone]
type Particle = {
  d: Seed
  tgt: Target | null
  delay: number
  gust: number
  lift: number
  ph: number
  fr: number
  j: number
  sz: number
}

export type IntroElements = {
  overlay: HTMLElement
  canvas: HTMLCanvasElement
  page: HTMLElement
  // the block under the dandelion: quote, then one mono line that holds the
  // attribution and the hint stacked in the same place
  block: HTMLElement | null
  quote: HTMLElement | null
  attribution: HTMLElement | null
  hint: HTMLElement | null
  onDone: () => void
}

const TONES: Tone[] = ["fg", "m", "l"]
const PLAY_MS = 2800

// quote timing, in ms
const ENTER_MS = 800 // dandelion fades in alone before the quote starts
const LINE_MS = 750 // each quote line starts as the one before settles
const RISE_MS = 1000 // each line's fade and 6px lift
const EXIT_MS = 600 // the quote's fade out and down on tap
const READ_MS = 2000 // pause before the hint replaces the attribution
// Once the visitor taps through, the quote is skipped when they come back to
// the homepage within the site. A reload starts it over, so the quote shows
// on every fresh visit and every refresh.
let quoteSeen = false

// Geometry in units of the head's radius R, from the head's centre. The head
// top sits ~1.08R up. The stem drops straight down, then bows down and to
// the left (a cubic curve), and ends behind the quote, which sits in the
// bottom-left corner of the screen.
const HEAD_UP = 1.08
const STEM: [number, number][] = [
  [0, 0.14],
  [0.02, 1.0],
  [-0.12, 1.75],
  [-0.85, 2.55],
]
const STEM_END = STEM[3][1]
const STEM_LEFT = -STEM[3][0]

function probeColor(css: string, prop: "color" | "backgroundColor") {
  const el = document.createElement("span")
  el.style.position = "absolute"
  el.style.visibility = "hidden"
  el.style[prop] = css
  document.body.appendChild(el)
  const value = getComputedStyle(el)[prop]
  el.remove()
  return value
}

export function startDandelionIntro({
  overlay,
  canvas,
  page,
  block,
  quote,
  attribution,
  hint,
  onDone,
}: IntroElements): () => void {
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    onDone()
    return () => {}
  }
  const c2d: CanvasRenderingContext2D = ctx
  const root = document.documentElement
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const prevOverflow = root.style.overflow
  root.style.overflow = "hidden"
  scrollTo(0, 0)

  let W = 0
  let H = 0
  let P: Particle[] = []
  let colors = { bg: "#fff", fg: "#141414", m: "#737373", l: "#e3e3e3" }
  let p = 0
  let rot = 0
  let last = performance.now()
  let raf = 0
  let playing = false
  let finished = false
  let geo = { R: 0, cx: 0, cy: 0 }

  const showQuote = !!(block && quote && attribution) && !quoteSeen
  const words = quote
    ? Array.from(quote.querySelectorAll<HTMLElement>("[data-word]"))
    : []
  let lineTops: number[] = [] // y of each quote line, top of screen = 0
  let lineOf: number[] = [] // quote line of each word
  let enterAt = 0 // when the entrance started (0 = not yet)
  let handoffTimer = 0
  let fadeInAt = 0
  if (block && !showQuote) {
    // hint only: drop the quote, keep the hint in the corner
    if (quote) quote.style.display = "none"
    if (attribution) attribution.style.display = "none"
  }

  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

  function readColors() {
    colors = {
      bg: getComputedStyle(document.body).backgroundColor,
      fg: getComputedStyle(document.body).color,
      m: probeColor("var(--muted-foreground)", "color"),
      l: probeColor("var(--leader)", "color"),
    }
  }

  function buildDandelion(): Seed[] {
    seed = 7
    const pts: Seed[] = []
    const N = 150
    const ga = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = ga * i
      const d: [number, number, number] = [
        Math.cos(th) * r,
        y,
        Math.sin(th) * r,
      ]
      for (let k = 0; k < 7; k++) {
        const t = 0.18 + k * 0.1
        pts.push({ v: [d[0] * t, d[1] * t, d[2] * t], kind: "stem", tip: t })
      }
      // pappus: a little umbrella of dots at the tip of each seed
      const ux = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
      let a = [
        d[1] * ux[2] - d[2] * ux[1],
        d[2] * ux[0] - d[0] * ux[2],
        d[0] * ux[1] - d[1] * ux[0],
      ]
      const al = Math.hypot(a[0], a[1], a[2])
      a = a.map((x) => x / al)
      const b = [
        d[1] * a[2] - d[2] * a[1],
        d[2] * a[0] - d[0] * a[2],
        d[0] * a[1] - d[1] * a[0],
      ]
      for (let k = 0; k < 7; k++) {
        const g = (k / 7) * Math.PI * 2
        const s = 0.1
        const v = [0, 1, 2].map(
          (j) => d[j] * 0.96 + a[j] * Math.cos(g) * s + b[j] * Math.sin(g) * s
        ) as [number, number, number]
        pts.push({ v, kind: "seed", tip: 1 })
      }
    }
    for (let i = 0; i < 90; i++) {
      const u = rnd() * 2 - 1
      const t = rnd() * Math.PI * 2
      const r = Math.sqrt(1 - u * u) * 0.14 * Math.cbrt(rnd())
      pts.push({
        v: [Math.cos(t) * r, u * 0.14 * Math.cbrt(rnd()), Math.sin(t) * r],
        kind: "core",
        tip: 0,
      })
    }
    // stem: dots spaced evenly along the curve, tip = how far down it
    const bez = (t: number) => {
      const u = 1 - t
      const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
      return [0, 1].map((j) =>
        STEM.reduce((acc, pt, i) => acc + pt[j] * w[i], 0)
      ) as [number, number]
    }
    const along: [number, number, number][] = [] // x, y, length so far
    let len = 0
    for (let i = 0; i <= 200; i++) {
      const pt = bez(i / 200)
      if (i) {
        const [px, py] = along[i - 1]
        len += Math.hypot(pt[0] - px, pt[1] - py)
      }
      along.push([pt[0], pt[1], len])
    }
    const n = 140
    for (let i = 0, k = 0; i < n; i++) {
      const at = (i / (n - 1)) * len
      while (k < along.length - 2 && along[k + 1][2] < at) k++
      const [x0, y0, l0] = along[k]
      const [x1, y1, l1] = along[k + 1]
      const f = l1 > l0 ? (at - l0) / (l1 - l0) : 0
      pts.push({
        s: [
          x0 + (x1 - x0) * f + (rnd() - 0.5) * 0.012,
          y0 + (y1 - y0) * f + (rnd() - 0.5) * 0.012,
        ],
        kind: "stalk",
        tip: -i / (n - 1),
      })
    }
    return pts
  }

  // Draw the homepage words in the first screen onto a hidden canvas.
  // Red = full-strength text, green = muted text, blue = rules and leaders.
  function sampleHomepage(): Target[] {
    const k = Math.min(devicePixelRatio || 1, 2)
    const oc = document.createElement("canvas")
    oc.width = Math.ceil(W * k)
    oc.height = Math.ceil(H * k)
    const o = oc.getContext("2d", { willReadFrequently: true })
    if (!o) return []
    o.scale(k, k)
    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT)
    const rg = document.createRange()
    const put = (txt: string, r: DOMRect, asc: number, desc: number) => {
      if (r.top > H || r.bottom < 0 || !r.width) return
      o.fillText(txt, r.left, r.top + (r.height - (asc + desc)) / 2 + asc)
    }
    let n: Node | null
    while ((n = walker.nextNode())) {
      const text = n as Text
      const el = text.parentElement
      if (!el || el.closest("[aria-hidden=true],noscript,script,style"))
        continue
      const cs = getComputedStyle(el)
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const fm = o.measureText("Hg")
      const size = parseFloat(cs.fontSize)
      const asc = fm.fontBoundingBoxAscent || size * 0.8
      const desc = fm.fontBoundingBoxDescent || size * 0.2
      o.fillStyle = cs.color === colors.m ? "#0f0" : "#f00"
      const re = /\S+/g
      let mt: RegExpExecArray | null
      while ((mt = re.exec(text.data))) {
        const word = mt[0]
        rg.setStart(text, mt.index)
        rg.setEnd(text, mt.index + word.length)
        if (rg.getClientRects().length > 1) {
          // the word wraps across lines, so place it letter by letter
          for (let i = 0; i < word.length; i++) {
            rg.setStart(text, mt.index + i)
            rg.setEnd(text, mt.index + i + 1)
            put(word[i], rg.getBoundingClientRect(), asc, desc)
          }
        } else put(word, rg.getBoundingClientRect(), asc, desc)
      }
    }
    o.fillStyle = "#00f"
    for (const el of page.querySelectorAll("[data-intro=rule]")) {
      const r = el.getBoundingClientRect()
      if (r.top < H) o.fillRect(r.left, r.top, r.width, Math.max(2, r.height))
    }
    for (const el of page.querySelectorAll("[data-intro=leader]")) {
      const r = el.getBoundingClientRect()
      if (r.top < H)
        for (let x = r.left; x < r.right; x += 6) o.fillRect(x, r.top, 3, 1.5)
    }
    return pickDots(o, oc.width, oc.height, k, 7000, (r, g, b) =>
      r > g && r > b ? "fg" : g > b ? "m" : "l"
    )
  }

  // Pick dots from the inked pixels of an offscreen canvas, in random order,
  // skipping any too close to one already picked: even coverage, no grid.
  function pickDots(
    o: CanvasRenderingContext2D,
    w: number,
    h: number,
    k: number,
    cap: number,
    toneOf: (r: number, g: number, b: number) => Tone
  ): Target[] {
    const img = o.getImageData(0, 0, w, h).data
    const cand: number[] = []
    for (let i = 0, j = 3; j < img.length; i++, j += 4)
      if (img[j] > 110) cand.push(i)
    for (let i = cand.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[cand[i], cand[j]] = [cand[j], cand[i]]
    }
    let md = 1.15
    let out: Target[] = []
    for (;;) {
      out = []
      const gw = Math.ceil(W / md) + 1
      const grid = new Map<number, Target[]>()
      const md2 = md * md
      for (const i of cand) {
        const x = ((i % w) + 0.5) / k
        const y = (Math.floor(i / w) + 0.5) / k
        const gx = Math.floor(x / md)
        const gy = Math.floor(y / md)
        let ok = true
        for (let a = -1; a <= 1 && ok; a++)
          for (let b = -1; b <= 1 && ok; b++) {
            const cell = grid.get((gy + a) * gw + gx + b)
            if (cell)
              for (const q of cell) {
                const dx = q[0] - x
                const dy = q[1] - y
                if (dx * dx + dy * dy < md2) {
                  ok = false
                  break
                }
              }
          }
        if (!ok) continue
        const j = i * 4
        const pt: Target = [x, y, toneOf(img[j], img[j + 1], img[j + 2])]
        const key = gy * gw + gx
        const list = grid.get(key)
        if (list) list.push(pt)
        else grid.set(key, [pt])
        out.push(pt)
      }
      if (out.length <= cap || md > 3) break
      md += 0.25
    }
    return out
  }

  // Place the quote block under the dandelion and group its words into
  // lines. Positions come from layout (offsetTop), so the entrance lift
  // doesn't shift them.

  function groupLines() {
    lineTops = []
    lineOf = []
    let lastTop = -Infinity
    for (const w of words) {
      if (w.offsetTop > lastTop + 4) {
        lastTop = w.offsetTop
        lineTops.push(w.offsetTop)
      }
      lineOf.push(lineTops.length - 1)
    }
  }

  // Balance the quote's lines: the narrowest width that keeps the same
  // number of lines, so they come out close to even.
  function balanceQuote() {
    if (!showQuote || !quote || !words.length) return
    quote.style.maxWidth = ""
    groupLines()
    const lines = lineTops.length
    if (lines < 2) return
    let lo = quote.clientWidth / lines
    let hi = quote.clientWidth
    for (let i = 0; i < 12 && hi - lo > 1; i++) {
      const mid = (lo + hi) / 2
      quote.style.maxWidth = `${mid}px`
      groupLines()
      if (lineTops.length > lines) lo = mid
      else hi = mid
    }
    quote.style.maxWidth = `${Math.ceil(hi)}px`
  }

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    W = innerWidth
    H = innerHeight
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    c2d.setTransform(dpr, 0, 0, dpr, 0, 0)
    readColors()
    // Fit the dandelion (head and stalk) and the block under it into the
    // screen, and centre the pair vertically.
    // The block is pinned to the bottom-left corner by CSS, and the
    // dandelion is always centred across the screen. Where its stem's end
    // falls over the quote's text (phones), the stem runs down onto the
    // quote's first line. Elsewhere the dandelion sits a little above the
    // middle of the space over the quote, clear of it.
    const margin = 40
    balanceQuote()
    const br = block?.getBoundingClientRect()
    const blockTop = br ? br.top : H - margin
    const cx = W / 2
    const fit = (space: number) =>
      Math.max(40, Math.min(W * 0.24, H * 0.2, space / (HEAD_UP + STEM_END)))
    let R = fit(blockTop - 32 - margin)
    let cy = 0
    const qr = showQuote && quote ? quote.getBoundingClientRect() : null
    const endX = cx - STEM_LEFT * R
    if (
      qr &&
      endX > qr.left + qr.width * 0.15 &&
      endX < qr.right - qr.width * 0.15
    ) {
      const endY = blockTop + Math.min(qr.height, 24) * 0.6
      R = fit(endY - margin)
      cy = endY - STEM_END * R
    } else {
      const space = blockTop - 32 - margin
      const fig = (HEAD_UP + STEM_END) * R
      cy = margin + (space - fig) * 0.46 + HEAD_UP * R
    }
    if (block) block.style.visibility = "visible"
    let D = buildDandelion()
    const T = sampleHomepage().sort((a, b) => a[0] - b[0])
    // every target gets a dot: reuse dots if the text needs more
    if (T.length > D.length) {
      const base = D
      D = Array.from(
        { length: T.length },
        (_, i) => base[Math.floor((i * base.length) / T.length)]
      )
    }
    D.forEach((d) => {
      d.x0 = d.v ? cx + d.v[0] * R : cx + (d.s ? d.s[0] : 0) * R
    })
    const order = D.map((_, i) => i).sort(
      (a, b) => (D[a].x0 ?? 0) - (D[b].x0 ?? 0)
    )
    P = order.map((di, rank) => {
      const d = D[di]
      let tgt: Target | null = null
      if (!T.length) tgt = null
      else if (D.length > T.length) {
        const k = Math.round((rank * T.length) / D.length)
        const pk = Math.round(((rank - 1) * T.length) / D.length)
        if (rank === 0 || k !== pk) tgt = T[Math.min(k, T.length - 1)]
      } else tgt = T[rank]
      // seeds leave first, then filaments, the core, and the stalk last
      const delay =
        d.kind === "seed"
          ? rnd() * 0.18
          : d.kind === "stem"
            ? 0.08 + (1 - d.tip) * 0.15 + rnd() * 0.12
            : d.kind === "core"
              ? 0.28 + rnd() * 0.1
              : 0.28 + -d.tip * 0.12 + rnd() * 0.05
      return {
        d,
        tgt,
        delay,
        gust: 0.15 + rnd() * 0.45,
        lift: 0.15 + rnd() * 0.5,
        ph: rnd() * 6.28,
        fr: 1 + rnd() * 2.5,
        j: (rnd() - 0.5) * 0.6,
        sz: d.kind === "seed" ? 1.5 : d.kind === "core" ? 1.6 : 1.25,
      }
    })
    geo = { R, cx, cy }
    // the canvas paints the cover from here on
    overlay.style.background = "transparent"
  }

  const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  const ss = (a: number, b: number, v: number) => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
    return k * k * (3 - 2 * k)
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!reduced.matches) rot += dt * 0.25 * (1 - Math.min(1, p * 3))
    c2d.clearRect(0, 0, W, H)
    // every dot has landed by p = .72; then the text is uncovered under the
    // dots while they shrink and fade into it
    const reveal = ss(0.72, 0.9, p)
    const handoff = ss(0.78, 0.98, p)
    const shrink = 1 - 0.7 * handoff
    const fadeIn = ss(0, 600, now - fadeInAt)
    const { R, cx, cy } = geo
    const cr = Math.cos(rot)
    const sr = Math.sin(rot)
    const ct = Math.cos(0.28)
    const st = Math.sin(0.28)
    const B: Record<Tone, number[][]> = {
      fg: Array.from({ length: 8 }, () => []),
      m: Array.from({ length: 8 }, () => []),
      l: Array.from({ length: 8 }, () => []),
    }
    for (const q of P) {
      let sx: number
      let sy: number
      let sa: number
      if (q.d.v) {
        const [x, y, z] = q.d.v
        const x1 = x * cr + z * sr
        const z1 = -x * sr + z * cr
        const y1 = y * ct - z1 * st
        const z2 = y * st + z1 * ct
        const f = 3 / (3 + z2)
        sx = cx + x1 * R * f
        sy = cy + y1 * R * f
        sa = (0.35 + 0.65 * ((1 - z2) / 2)) * fadeIn
      } else {
        const s = q.d.s ?? [0, 0]
        sx = cx + s[0] * R
        sy = cy + s[1] * R
        // the stem thins out toward its end
        sa = 0.55 * (1 - 0.5 * ss(0.7, 1, -q.d.tip)) * fadeIn
      }
      let x: number
      let y: number
      let a: number
      let tone: Tone = "fg"
      let e = 0
      if (reduced.matches) {
        x = sx
        y = sy
        a = sa * (1 - Math.min(1, p * 2))
      } else {
        e = ease(Math.min(1, Math.max(0, (p * 1.32 - q.delay) / 0.5)))
        if (q.tgt) {
          const [ex, ey] = q.tgt
          const u = 1 - e
          // wind-bent curve: drift out to the side and up, then settle
          const mx = (sx + ex) / 2 + q.gust * W * 0.5
          const my = (sy + ey) / 2 - q.lift * H * 0.3 + q.j * 60
          x = u * u * sx + 2 * u * e * mx + e * e * ex
          y = u * u * sy + 2 * u * e * my + e * e * ey
          const fl = Math.sin(Math.PI * e) * 8
          x += Math.sin(e * q.fr * 6.28 + q.ph) * fl
          y += Math.cos(e * q.fr * 5 + q.ph) * fl * 0.6
          a = sa + (1 - sa) * e
          if (e > 0.6) tone = q.tgt[2]
        } else {
          // spare seeds blow off screen
          x = sx + e * q.gust * W * 1.4 + Math.sin(e * q.fr * 6.28 + q.ph) * 10
          y = sy - e * q.lift * H * 0.7
          a = sa * (1 - e)
        }
      }
      if (a <= 0.02) continue
      B[tone][Math.min(7, Math.floor(a * 8))].push(
        x,
        y,
        (q.sz + (1.1 - q.sz) * e) * shrink
      )
    }
    c2d.globalAlpha = 1 - reveal
    c2d.fillStyle = colors.bg
    c2d.fillRect(0, 0, W, H)
    for (const tone of TONES) {
      c2d.fillStyle = colors[tone]
      for (let b = 0; b < 8; b++) {
        const arr = B[tone][b]
        if (!arr.length) continue
        c2d.globalAlpha = ((b + 0.5) / 8) * (1 - handoff)
        c2d.beginPath()
        for (let i = 0; i < arr.length; i += 3) {
          const s = arr[i + 2]
          c2d.rect(arr[i] - s / 2, arr[i + 1] - s / 2, s, s)
        }
        c2d.fill()
      }
    }
    c2d.globalAlpha = 1
    if (p >= 1) {
      finish()
      return
    }
    raf = requestAnimationFrame(frame)
  }

  function finish() {
    if (finished) return
    finished = true
    root.style.overflow = prevOverflow
    teardown()
    onDone()
  }

  function show(el: HTMLElement | null, delay: number) {
    if (!el) return
    el.style.transition = reduced.matches
      ? "none"
      : `opacity ${RISE_MS}ms ease-out ${delay}ms, ` +
        `transform ${RISE_MS}ms cubic-bezier(.2,.7,.2,1) ${delay}ms`
    el.style.opacity = "1"
    el.style.transform = "none"
  }

  function handoffToHint() {
    if (attribution) {
      attribution.style.transition = "opacity 300ms ease-in"
      attribution.style.opacity = "0"
    }
    if (hint) {
      hint.style.transition = "opacity 450ms ease-out 200ms"
      hint.style.opacity = "1"
    }
  }

  // Dandelion first; then the quote line by line, its attribution, a
  // reading pause, and the hint in the attribution's place.
  function enter() {
    enterAt = performance.now()
    if (!showQuote) {
      if (hint) {
        hint.style.transition = reduced.matches
          ? "none"
          : `opacity 450ms ease-out ${ENTER_MS}ms`
        hint.style.opacity = "1"
      }
      return
    }
    const lines = lineTops.length
    words.forEach((w, i) => show(w, ENTER_MS + (lineOf[i] ?? 0) * LINE_MS))
    // the attribution comes in on the next beat after the last line
    const attrAt = ENTER_MS + lines * LINE_MS
    show(attribution, attrAt)
    handoffTimer = window.setTimeout(
      handoffToHint,
      reduced.matches ? READ_MS : attrAt + RISE_MS + READ_MS
    )
  }

  function play() {
    if (playing || finished) return
    playing = true
    clearTimeout(handoffTimer)
    quoteSeen = true
    if (block) {
      // the quote fades out and down while the dandelion blows away
      block.style.transition = reduced.matches
        ? "opacity 500ms ease-out"
        : `opacity ${EXIT_MS}ms ease-in, transform ${EXIT_MS}ms ease-in`
      block.style.opacity = "0"
      if (!reduced.matches) block.style.transform = "translateY(12px)"
    }
    const t0 = performance.now()
    const dur = reduced.matches ? 500 : PLAY_MS
    const tick = (now: number) => {
      p = Math.min(1, (now - t0) / dur)
      if (p < 1 && !finished) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  const onClick = () => play()
  const onKey = (e: KeyboardEvent) => {
    if (["Enter", " ", "ArrowDown", "PageDown"].includes(e.key)) {
      e.preventDefault()
      play()
    }
  }
  let resizeTimer = 0
  const onResize = () => {
    if (playing) return
    clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(layout, 120)
  }
  const scheme = matchMedia("(prefers-color-scheme: dark)")
  const onScheme = () => {
    readColors()
    if (!playing) layout()
  }

  overlay.addEventListener("click", onClick)
  addEventListener("keydown", onKey)
  addEventListener("resize", onResize)
  scheme.addEventListener("change", onScheme)

  function teardown() {
    cancelAnimationFrame(raf)
    clearTimeout(handoffTimer)
    clearTimeout(resizeTimer)
    overlay.removeEventListener("click", onClick)
    removeEventListener("keydown", onKey)
    removeEventListener("resize", onResize)
    scheme.removeEventListener("change", onScheme)
  }

  let cancelled = false
  const fonts = document.fonts
  Promise.resolve(fonts ? fonts.ready : undefined).then(() => {
    if (cancelled) return
    layout()
    last = fadeInAt = performance.now()
    raf = requestAnimationFrame(frame)
    // let the hidden starting styles paint before the entrance transitions
    requestAnimationFrame(() => {
      if (!cancelled && !playing) enter()
    })
  })

  return () => {
    cancelled = true
    teardown()
    root.style.overflow = prevOverflow
  }
}
