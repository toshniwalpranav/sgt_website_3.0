import { useEffect, useRef, useState } from 'react'
import '@fontsource/chakra-petch/latin-700.css'
import logo from './assets/logo.jpg?inline'
import { COMPANY, STEPS, SERVICES, WHY, INDUSTRIES, FAQS, ROTATING, JOBS, JOB_DEPARTMENTS, JOB_TYPES, JOB_MODES, PERKS, HIRING_STEPS, GALLERY, GALLERY_CATS, TECH_GROUPS, TECH_PRESETS } from './data'

// Paste your Formspree form ID here (from https://formspree.io/f/XXXXXXX)

const NAV = [
  ['book', 'Book a Call'],
  ['gallery', 'Gallery'],
  ['careers', 'Careers'],
  ['faq', 'FAQ'],
  ['admin', 'Admin'],
]

/* ---------- hooks ---------- */
function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('theme')
      if (saved) return saved
    } catch {}
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch {}
  }, [theme])
  return [theme, () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))]
}

function useActiveSection(ids, page) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ids.forEach(id => { const el = document.getElementById(id); el && io.observe(el) })
    return () => io.disconnect()
  }, [page])
  return active
}

/* Scroll transition between sections: every block inside a section fades and slides up (staggered) as it enters the screen */
function useSectionTransitions(page) {
  useEffect(() => {
    if (reduceMotion() || !('IntersectionObserver' in window)) return
    const timers = []
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return
      const el = e.target
      io.unobserve(el)
      el.setAttribute('data-tr-in', '')
      timers.push(setTimeout(() => { // hand the element back to its normal styles (keeps hover effects intact)
        el.removeAttribute('data-tr'); el.removeAttribute('data-tr-in'); el.style.removeProperty('--tr-d')
      }, 1400))
    }), { threshold: 0.12 })
    document.querySelectorAll('main > section:not(.hero)').forEach(sec => {
      const root = sec.querySelector(':scope > .wrap') || sec
      let i = 0
      Array.from(root.children).forEach(el => {
        if (el.classList.contains('reveal')) return // already animated by <Reveal>
        el.setAttribute('data-tr', '')
        el.style.setProperty('--tr-d', `${Math.min(i++, 5) * 0.1}s`)
        io.observe(el)
      })
    })
    return () => { io.disconnect(); timers.forEach(clearTimeout); document.querySelectorAll('[data-tr]').forEach(el => { el.removeAttribute('data-tr'); el.removeAttribute('data-tr-in'); el.style.removeProperty('--tr-d') }) }
  }, [page])
}

/* ---------- small pieces ---------- */
function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect() }
    }, { threshold: 0.1 })
    ref.current && io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

/* Tiny hash router: Careers and FAQ are their own pages (#/careers, #/faq), everything else is the home page */
const PAGES = ['careers', 'faq', 'admin', 'book', 'gallery']
const pageFromHash = () => {
  const m = window.location.hash.match(/^#\/(\w+)/)
  return m && PAGES.includes(m[1]) ? m[1] : 'home'
}
const router = { page: pageFromHash(), pending: null }
function openPage(page, section) {
  router.pending = section || null
  if (router.page === page) {
    // already on that page: just scroll
    if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
    router.pending = null
    return
  }
  window.location.hash = page === 'home' ? '/' : `/${page}`
}
function go(id) {
  if (PAGES.includes(id)) return openPage(id)
  if (id === 'top') return openPage('home')
  const inCareers = id === 'apply' || id === 'openings'
  const target = inCareers ? 'careers' : 'home'
  if (router.page !== target) return openPage(target, id)
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

async function sendToServer(payload) {
  try {
    const res = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    return res.ok
  } catch {
    return false
  }
}

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---------- interaction helpers ---------- */
// Words that fade/slide in one by one when scrolled into view
function SplitText({ text, as: Tag = 'h2', className = '' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect() } }, { threshold: 0.4 })
    ref.current && io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`split ${shown ? 'in' : ''} ${className}`} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span className="sw" key={i} aria-hidden="true"><span style={{ '--i': i }}>{w}&nbsp;</span></span>
      ))}
    </Tag>
  )
}

// Number that counts up when visible
function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reduceMotion()) { setN(to); return }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = t => {
        const k = Math.min((t - t0) / 1200, 1)
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))))
        if (k < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    ref.current && io.observe(ref.current)
    return () => io.disconnect()
  }, [to])
  return <span ref={ref}>{n}{suffix}</span>
}

// Card that tilts toward the pointer and carries a light spot
function Tilt({ as: Tag = 'div', className = '', children, ...rest }) {
  const move = e => {
    if (reduceMotion() || e.pointerType === 'touch') return
    const el = e.currentTarget, r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`)
  }
  const leave = e => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }
  return <Tag className={`tilt ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>{children}</Tag>
}

// Toast + click effects (global, no prop drilling)
const toastBus = { fn: null }
const toast = msg => toastBus.fn && toastBus.fn(msg)

function Toasts() {
  const [items, setItems] = useState([])
  useEffect(() => {
    toastBus.fn = msg => {
      const id = Math.random()
      setItems(l => [...l.slice(-2), { id, msg }])
      setTimeout(() => setItems(l => l.filter(x => x.id !== id)), 2600)
    }
    return () => { toastBus.fn = null }
  }, [])
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map(t => <div className="toast" key={t.id}>{t.msg}</div>)}
    </div>
  )
}

function burst(x, y, n = 22) {
  if (reduceMotion()) return
  const colors = ['#e11d2a', '#f5c542', '#ef3b46', '#ffd978', '#fff']
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i')
    d.className = 'confetti'
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 130
    d.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * v}px;--dy:${Math.sin(a) * v - 40}px;--rot:${Math.random() * 720 - 360}deg`
    document.body.appendChild(d)
    setTimeout(() => d.remove(), 1100)
  }
}
const burstAtCenter = () => burst(window.innerWidth / 2, window.innerHeight / 2.4, 60)

// One global listener: ripple on every button/link-button, magnetic pull on .btn
function useClickFx() {
  useEffect(() => {
    const onDown = e => {
      const t = e.target.closest?.('.btn,.chip,.step,.slot,.day,.icon-btn,.card.service,.card.job,.hiring,.tag-btn,.svc-card,.svc-fbtn')
      if (!t || t.disabled || reduceMotion()) return
      const r = t.getBoundingClientRect()
      const s = document.createElement('span')
      s.className = 'ripple'
      const size = Math.max(r.width, r.height) * 2
      s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`
      t.appendChild(s)
      setTimeout(() => s.remove(), 650)
    }
    const onMove = e => {
      if (reduceMotion()) return
      document.querySelectorAll('.btn:not(.sm):not(:disabled)').forEach(b => {
        const r = b.getBoundingClientRect()
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2
        const dx = e.clientX - cx, dy = e.clientY - cy
        const near = Math.hypot(dx, dy) < Math.max(r.width, 120) * 0.75
        b.style.setProperty('--tx', near ? `${dx * 0.18}px` : '0px')
        b.style.setProperty('--ty', near ? `${dy * 0.28}px` : '0px')
      })
    }
    document.addEventListener('pointerdown', onDown)
    const fine = window.matchMedia?.('(pointer:fine)').matches
    if (fine) document.addEventListener('pointermove', onMove, { passive: true })
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('pointermove', onMove) }
  }, [])
}

// Cursor glow that follows the mouse across the page (desktop only)
function CursorGlow() {
  const ref = useRef(null)
  useEffect(() => {
    if (reduceMotion() || !window.matchMedia?.('(pointer:fine)').matches) return
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf
    const on = e => { tx = e.clientX; ty = e.clientY }
    const loop = () => {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14
      if (ref.current) ref.current.style.transform = `translate(${x - 150}px,${y - 150}px)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', on, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { window.removeEventListener('pointermove', on); cancelAnimationFrame(raf) }
  }, [])
  return <div className="glow" ref={ref} aria-hidden="true" />
}

// Dots on the right edge that show where you are and jump between sections
const DOTS = [['top', 'Home'], ['tech', 'Tech Stack'], ['delivery', 'How We Deliver'], ['services', 'Services'], ['why', 'Why Us'], ['contact', 'Get in Touch'], ['about', 'About']]
function SideDots({ active }) {
  const cur = active || 'top'
  return (
    <nav className="dots" aria-label="Page sections">
      {DOTS.map(([id, label]) => (
        <button key={id} className={cur === id ? 'on' : ''} aria-label={label} onClick={() => (id === 'top' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : go(id))}>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}

/* ---------- intro splash, progress bar, whatsapp ---------- */
function Splash({ onDone }) {
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const a = setTimeout(() => setLeaving(true), 1500)
    const b = setTimeout(onDone, 2100)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])
  return (
    <div className={`splash ${leaving ? 'leave' : ''}`} aria-hidden="true">
      <div className="splash-inner">
        <img src={logo} alt="Shree Gajanan Technologies logo" />
        <div className="splash-name"><b>Shree Gajanan</b> Technologies</div>
        <div className="splash-bar"><i /></div>
      </div>
    </div>
  )
}

function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      if (ref.current) ref.current.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return <div className="progress" ref={ref} aria-hidden="true" />
}

function WhatsApp() {
  const num = COMPANY.whatsapp
  const href = num ? `https://wa.me/${num}?text=${encodeURIComponent('Hello, I would like to know more about your services.')}` : '#contact'
  return (
    <a className="wa" href={href} target={num ? '_blank' : undefined} rel="noopener noreferrer" aria-label="Chat on WhatsApp"
       onClick={e => { if (!num) { e.preventDefault(); go('contact') } }}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
        <path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>
      </svg>
      <span className="wa-label">Chat on WhatsApp</span>
    </a>
  )
}

/* ---------- header ---------- */
function Header({ theme, toggleTheme, active }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const jump = id => { setOpen(false); go(id) }
  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="wrap nav">
        <a href="#top" className="logo" onClick={e => { e.preventDefault(); setOpen(false); openPage('home') }}>
          <img src={logo} alt="Shree Gajanan Technologies logo" />
          <span><b>Shree Gajanan</b> Technologies Pvt Ltd</span>
        </a>
        <nav className={`links ${open ? 'open' : ''}`} aria-label="Main">
          {NAV.map(([id, label]) => (id === 'admin' && COMPANY.adminUrl
            ? <a key={id} href={COMPANY.adminUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>{label}</a>
            : <a key={id} href={PAGES.includes(id) ? `#/${id}` : `#${id}`} className={active === id ? 'active' : ''} onClick={e => { e.preventDefault(); jump(id) }}>{label}</a>
          ))}
        </nav>
        <div className="nav-tools">
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle dark mode">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <button className="icon-btn burger" onClick={() => setOpen(o => !o)} aria-label="Menu" aria-expanded={open}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </header>
  )
}

/* ---------- admin (placeholder until a real admin site is connected) ---------- */
function Admin() {
  return (
    <section>
      <div className="wrap narrow admin-box">
        <h2>Admin</h2>
        <p className="sub">The admin area is not connected yet. When your admin site is ready, add its address as <code>adminUrl</code> in <code>src/data.js</code> and this link will open it directly.</p>
        <button className="btn ghost" onClick={() => openPage('home')}>Back to home</button>
      </div>
    </section>
  )
}

/* ---------- hero ---------- */
const HEADLINE = ['We', 'clear', 'the', 'path.', 'You', 'grow', 'the', 'business.']

const ROTATING_TO = ['webdev', 'appdev', 'stack', 'growth', 'branding', 'orm'] // each rotating word opens its service

/* Network of nodes with data packets travelling between them; reacts to the pointer */
/* ---------- hero background: binary rain + wireframe sphere + cursor glow (red on white) ---------- */
const SPH_N = 84
const SPH_PTS = Array.from({ length: SPH_N }, (_, i) => {
  const y = 1 - 2 * (i + 0.5) / SPH_N, r = Math.sqrt(1 - y * y), a = i * 2.399963
  return { x: Math.cos(a) * r, y, z: Math.sin(a) * r }
})
const SPH_EDGES = (() => {
  const seen = new Set(), out = []
  SPH_PTS.forEach((p, i) => {
    SPH_PTS.map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2 })).filter(o => o.j !== i)
      .sort((x, y) => x.d - y.d).slice(0, 5).forEach(o => {
        const k = i < o.j ? i + '-' + o.j : o.j + '-' + i
        if (!seen.has(k)) { seen.add(k); out.push([i, o.j]) }
      })
  })
  return out
})()

function HeroPattern() {
  const cvRef = useRef(null), glowRef = useRef(null)
  useEffect(() => {
    const cv = cvRef.current, glow = glowRef.current, host = cv.parentElement, ctx = cv.getContext('2d')
    const calm = reduceMotion()
    let W = 0, H = 0, raf = 0, visible = true, brand = '#e11d2a', frameN = 0
    let cols = [], pulse = 0, tiltX = 0, tiltY = 0, rot = 0, last = performance.now()
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: false }
    const sph = SPH_PTS.map(() => ({ dx: 0, dy: 0, vx: 0, vy: 0 }))
    const CW = 20
    const readBrand = () => { brand = getComputedStyle(host).getPropertyValue('--accent').trim() || '#e11d2a' }
    const initRain = () => {
      cols = []
      for (let i = 0; i < Math.ceil(W / CW); i++) cols.push({ x: i * CW + 10, y: Math.random() * H, v: 30 + Math.random() * 70, len: 8 + (Math.random() * 16 | 0), chars: Array.from({ length: 30 }, () => Math.random() < 0.5 ? '0' : '1'), ox: 0 })
    }
    const resize = () => {
      const r = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width; H = r.height
      cv.width = W * dpr; cv.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      readBrand(); initRain()
      if (calm) draw(0)
    }
    function draw(dt) {
      mouse.x += (mouse.tx - mouse.x) * 0.18; mouse.y += (mouse.ty - mouse.y) * 0.18
      const mx = mouse.on ? mouse.x : -9999, my = mouse.on ? mouse.y : -9999
      ctx.clearRect(0, 0, W, H)
      pulse *= 0.94
      ctx.font = "600 15px Inter,monospace"; ctx.textAlign = 'center'
      for (const c of cols) {
        const fade = Math.max(0, Math.min(1, (c.x / W - 0.38) / 0.35))
        if (!calm) c.y += c.v * dt
        if (c.y - c.len * 20 > H) c.y = -20
        const ddx = c.x - mx, nearX = Math.max(0, 1 - Math.abs(ddx) / 140)
        c.ox += ((ddx > 0 ? 1 : -1) * nearX * 26 * (mouse.on ? 1 : 0) - c.ox) * 0.12
        for (let k = 0; k < c.len; k++) {
          const y = (c.y - k * 20) % (H + 40)
          if (y < -20 || y > H) continue
          const hot = Math.max(0, 1 - Math.hypot(c.x + c.ox - mx, y - my) / 170)
          const al = (1 - k / c.len) * 0.55 * Math.max(fade, hot * 0.8) + hot * 0.55
          if (al < 0.02) continue
          if (hot > 0.05 && Math.random() < 0.04) c.chars[k] = c.chars[k] === '0' ? '1' : '0'
          ctx.fillStyle = brand; ctx.globalAlpha = Math.min(al, 1)
          ctx.fillText(c.chars[k], c.x + c.ox, y + (hot > 0 ? -hot * 6 : 0))
        }
      }
      ctx.globalAlpha = 1
      const small = W < 760
      const R = Math.min(W, H) * (small ? 0.34 : 0.36), cx = small ? W * 0.72 : W * 0.76, cy = small ? H * 0.62 : H * 0.5
      const aimX = mouse.on ? (mx / W - 0.5) * 0.9 : 0, aimY = mouse.on ? (my / H - 0.5) * 0.6 : 0
      tiltX += (aimY - tiltX) * 0.05; tiltY += (aimX - tiltY) * 0.05
      if (!calm) rot += dt * 0.18
      const yaw = rot + tiltY, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(tiltX), sp = Math.sin(tiltX), sc = 1 + pulse * 0.08
      const P = SPH_PTS.map((p, i) => {
        const x = p.x * cyw + p.z * syw, z = -p.x * syw + p.z * cyw
        const y2 = p.y * cp - z * sp, z2 = p.y * sp + z * cp
        const per = 1 / (1.7 - z2 * 0.5)
        const sx = cx + x * R * per * sc, sy = cy + y2 * R * per * sc, q = sph[i]
        const ex = sx + q.dx - mx, ey = sy + q.dy - my, d = Math.hypot(ex, ey)
        if (d < 140 && d > 0.1) { const f = (1 - d / 140) * 5; q.vx += ex / d * f; q.vy += ey / d * f }
        q.vx += -q.dx * 0.06; q.vy += -q.dy * 0.06; q.vx *= 0.82; q.vy *= 0.82; q.dx += q.vx; q.dy += q.vy
        return { x: sx + q.dx, y: sy + q.dy, z: z2 }
      })
      ctx.strokeStyle = brand
      for (const [i, j] of SPH_EDGES) {
        const a = P[i], b = P[j], depth = ((a.z + b.z) / 2 + 1) / 2
        const hot = Math.max(0, 1 - Math.hypot((a.x + b.x) / 2 - mx, (a.y + b.y) / 2 - my) / 200)
        ctx.globalAlpha = Math.min(1, 0.18 + depth * 0.55 + hot * 0.6); ctx.lineWidth = 1 + hot * 1.6
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      ctx.fillStyle = brand
      for (const p of P) {
        const hot = Math.max(0, 1 - Math.hypot(p.x - mx, p.y - my) / 160)
        ctx.globalAlpha = Math.min(1, 0.3 + (p.z + 1) * 0.3 + hot)
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 + hot * 3.5, 0, 6.283); ctx.fill()
      }
      ctx.globalAlpha = 1
      glow.style.transform = `translate(${mouse.x}px,${mouse.y}px)`
    }
    const loop = t => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min((t - last) / 1000, 0.05); last = t
      if (!visible) return
      if (++frameN % 40 === 0) readBrand()
      draw(dt)
    }
    const move = e => {
      const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height
      if (!inside) { if (mouse.on) leave(); return }
      mouse.tx = x; mouse.ty = y
      if (!mouse.on) { mouse.x = x; mouse.y = y }
      mouse.on = true; glow.style.opacity = 1
    }
    const leave = () => { mouse.on = false; mouse.tx = mouse.ty = -9999; glow.style.opacity = 0 }
    const down = () => { if (mouse.on) pulse = 1 }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(host)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(host)
    if (!calm) {
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('pointerdown', down)
      document.addEventListener('pointerleave', leave)
      raf = requestAnimationFrame(loop)
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); document.removeEventListener('pointerleave', leave) }
  }, [])
  return (
    <div className="hero-pattern" aria-hidden="true">
      <canvas ref={cvRef} />
      <div className="hero-glow" ref={glowRef} />
    </div>
  )
}
function Hero({ delayed, onOpenService }) {
  const ref = useRef(null)
  const move = e => {
    if (reduceMotion() || e.pointerType === 'touch') return
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    ref.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  return (
    <section ref={ref} onPointerMove={move} className={`hero ${delayed ? 'delayed' : ''}`} id="top">
      <HeroPattern />
      <div className="wrap hero-in hero-grid">
        <div className="hero-copy">
          <h1 aria-label={HEADLINE.join(' ')}>
            {HEADLINE.map((w, n) => (
              <span key={n} className={`w ${n >= 4 ? 'hl' : ''}`} style={{ '--i': n }} aria-hidden="true">{w}&nbsp;</span>
            ))}
          </h1>
          <p className="lead fx" style={{ '--i': 9 }}>Everything your business needs online: build it, design it, market it and run it, with one dependable partner.</p>
        </div>
      </div>
    </section>
  )
}

/* ---------- about ---------- */
function About() {
  return (
    <section id="about" className="alt">
      <div className="wrap about-grid">
        <Reveal>
          <SplitText text="About Us" />
          <p className="sub">A Pune-based technology company serving businesses in India and around the world.</p>
          <p className="text">{COMPANY.legal} is a registered company based in Pune, Maharashtra. We help startups, small businesses and established companies with web development, design, digital marketing and business automation.</p>
          <p className="text">Our name reflects how we work. <em>Shree</em> stands for prosperity and <em>Gajanan</em> for the remover of obstacles. We aim to take the blocks out of your project so your business can grow.</p>
          <a className="link" href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer">Follow us on LinkedIn →</a>
        </Reveal>
        <div className="facts">
          {[
            ['Registered company', COMPANY.legal],
            ['Founder', COMPANY.founder],
            ['Based in', COMPANY.location],
            ['We serve', 'Businesses in India, the US, Europe and beyond'],
          ].map(([h, p], n) => (
            <Reveal key={h} delay={n * 90}>
              <Tilt className="card"><h3>{h}</h3><p>{p}</p></Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- how we deliver ---------- */
const STEP_ICONS = [
  'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z',
  'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  'M16 18l6-6-6-6M8 6l-6 6 6 6',
  'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  'M5 15c-1 3-1 5-1 5s2 0 5-1M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5zM15 9h.01',
]
function Delivery() {
  return (
    <section id="delivery" className="del-sec">
      <div className="co-blob b3" aria-hidden="true" />
      <div className="wrap co-wrap">
        <Reveal>
          <span className="svc-eyebrow">How we deliver</span>
          <SplitText text="From first call to launch" />
          <p className="co-lead">One team, six clear steps. You always know what happens next.</p>
        </Reveal>
        <ol className="steps">
          {STEPS.map((st, i) => (
            <li key={st.title}>
              <Reveal delay={i * 110}>
                <Tilt className="card step-card">
                  <span className="step-n">{i + 1}</span>
                  <svg className="step-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={STEP_ICONS[i]} /></svg>
                  <h3>{st.title}</h3>
                  <p>{st.text}</p>
                </Tilt>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- services ---------- */
const SVC_ICONS = {
  custom: <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />,
  webdev: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20" /></>,
  appdev: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  stack: <path d="M17.5 19a4.5 4.5 0 1 0-1-8.9A6 6 0 0 0 4.5 12 3.5 3.5 0 0 0 6 19z" />,
  qa: <><circle cx="12" cy="12" r="10" /><path d="M8 12l3 3 5-6" /></>,
  training: <path d="M22 9L12 4 2 9l10 5 10-5zM6 11v5c3 2.5 9 2.5 12 0v-5" />,
  techconsult: <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z" />,
  growth: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  branding: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  enable: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />,
  orm: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  research: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
}
const SVC_FILTERS = ['Technology', 'Transformation']
const SVC_TAG = {
  Technology: 'Build, run and learn the tools that power your business.',
  Transformation: 'Strategy, brand and reputation work that helps your business grow.',
}

function ServiceCard({ s, n, open, onToggle, onRequest }) {
  return (
    <article id={`svc-${s.id}`} className={`svc-card ${open ? 'open' : ''}`} onClick={onToggle}>
      <div className="svc-top">
        <div className="svc-ico"><svg viewBox="0 0 24 24" aria-hidden="true">{SVC_ICONS[s.id]}</svg></div>
        <span className="svc-num">{String(n).padStart(2, '0')}</span>
      </div>
      <span className="svc-tag">{s.cat}</span>
      <h3>{s.title}</h3>
      <p className="svc-short">{s.short}</p>
      <div className="svc-more"><div><ul className="svc-points">{s.points.map(p => <li key={p}>{p}</li>)}</ul></div></div>
      <div className="svc-foot">
        <button className="svc-req" onClick={e => { e.stopPropagation(); onRequest(s) }}>Request this service <i aria-hidden="true">→</i></button>
        <button className="svc-tog" aria-expanded={open} aria-label={open ? 'Hide details' : 'Show details'} onClick={e => { e.stopPropagation(); onToggle() }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </div>
    </article>
  )
}

function Services({ onRequest, openId, clearOpenId }) {
  const [filter, setFilter] = useState('Technology')
  const [open, setOpen] = useState(null)
  useEffect(() => {
    if (!openId) return
    const sv = SERVICES.find(x => x.id === openId)
    if (sv) {
      setFilter(sv.cat); setOpen(sv.id); go('services')
      setTimeout(() => document.getElementById(`svc-${sv.id}`)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }), 450)
    }
    clearOpenId()
  }, [openId])
  useEffect(() => {
    const k = e => e.key === 'Escape' && setOpen(null)
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [])
  const items = SERVICES.filter(s => s.cat === filter)
  return (
    <section id="services" className="alt">
      <div className="wrap">
        <Reveal>
          <div className="svc-grid-head">
            <span className="svc-eyebrow">Services</span>
            <SplitText text="What We Do" />
            <p className="sub">{SVC_TAG[filter]} Tap a card to see what is included.</p>
          </div>
        </Reveal>
        <div className="svc-filters" role="group" aria-label="Choose a service area">
          {SVC_FILTERS.map(f => (
            <button key={f} className={`svc-fbtn ${filter === f ? 'on' : ''}`} aria-pressed={filter === f}
              onClick={() => { setFilter(f); setOpen(null) }}>
              {f} <small>{SERVICES.filter(s => s.cat === f).length}</small>
            </button>
          ))}
        </div>
        <div className="svc-cards">
          {items.map((s, i) => (
            <ServiceCard key={`${filter}-${s.id}`} s={s} n={i + 1} open={open === s.id}
              onToggle={() => setOpen(o => o === s.id ? null : s.id)} onRequest={onRequest} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- why ---------- */
const WHY_ICONS = [
  <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  <><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><path d="M8 9h8M8 13h5" /></>,
  <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  <><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" /><path d="M9 7h6M9 11h6" /></>,
]

function Why({ onIndustry }) {
  return (
    <section id="why">
      <div className="wrap">
        <Reveal>
          <div className="why-head">
            <span className="svc-eyebrow">Why us</span>
            <SplitText text="Why Work With Us" />
            <p className="sub">Built for clients in India and abroad.</p>
          </div>
        </Reveal>
        <div className="why-grid">
          {WHY.map((w, n) => (
            <Reveal key={w.title} delay={n * 80}>
              <article className="why-card">
                <span className="why-n" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                <div className="why-ico"><svg viewBox="0 0 24 24" aria-hidden="true">{WHY_ICONS[n % WHY_ICONS.length]}</svg></div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="why-ind">
            <div>
              <h3>Industries we serve</h3>
              <p>Tap your industry and we will start your enquiry for you.</p>
            </div>
            <div className="why-chips">
              {INDUSTRIES.map(i => <button key={i} className="why-chip" onClick={() => onIndustry(i)}>{i} <i aria-hidden="true">→</i></button>)}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- book a call ---------- */
const SLOT_HOURS = [10, 11, 12, 14, 15, 16, 17] // IST, inside 9:00-18:00

function nextWorkdays(count) {
  const out = []
  for (let k = 1; out.length < count && k < 30; k++) {
    const d = new Date(Date.now() + k * 86400000)
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).formatToParts(d)
    const g = t => p.find(x => x.type === t).value
    if (['Sat', 'Sun'].includes(g('weekday'))) continue
    out.push({ y: +g('year'), m: +g('month') - 1, d: +g('day'), wd: g('weekday') })
  }
  return out
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const istInstant = (day, hour) => new Date(Date.UTC(day.y, day.m, day.d, hour, 0) - 330 * 60000)
const fmtHour = h => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'PM' : 'AM'}`

function BookCall() {
  const days = useRef(nextWorkdays(8)).current
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'your time zone'
  const [day, setDay] = useState(0)
  const [hour, setHour] = useState(null)
  const [f, setF] = useState({ name: '', email: '', topic: SERVICES[0].title, code: '+91', phone: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle')
  const set = k => e => setF({ ...f, [k]: e.target.value })

  const local = h => istInstant(days[day], h).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const localDay = h => istInstant(days[day], h).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })

  const submit = async e => {
    e.preventDefault()
    const er = {}
    if (hour === null) er.slot = 'Please choose a time slot.'
    if (f.name.trim().length < 2) er.name = 'Please enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Please enter a valid email address.'
    if (!/^\d{6,14}$/.test(f.phone.replace(/[\s-]/g, ''))) er.phone = 'Please enter a valid contact number.'
    setErrors(er)
    if (Object.keys(er).length) return
    setState('sending')
    const d = days[day]
    const ok = await sendToServer({
      name: f.name,
      email: f.email,
      phone: `${f.code} ${f.phone}`,
      topic: f.topic,
      call_time_ist: `${d.wd}, ${d.d} ${MONTHS[d.m]} ${d.y}, ${fmtHour(hour)} IST`,
      call_time_visitor: `${localDay(hour)}, ${local(hour)} (${tz})`,
      _subject: 'Call request from Shree Gajanan Technologies website',
    })
    setState(ok ? 'ok' : 'error')
    if (ok) burstAtCenter()
  }

  return (
    <section id="book" className="alt">
      <div className="wrap narrow">
        <Reveal>
          <SplitText text="Book a Call" />
          <p className="sub">Pick a time that suits you. Times are shown in your local time zone. We will confirm your slot by email.</p>
        </Reveal>

        {state === 'ok' ? (
          <div className="thanks" role="status">
            <div className="check">✓</div>
            <h3>Call request received</h3>
            <p>You asked for {localDay(hour)} at {local(hour)} ({tz}). We will confirm by email shortly.</p>
            <button className="btn ghost" onClick={() => { setState('idle'); setHour(null) }}>Request another time</button>
          </div>
        ) : (
          <form className="book" onSubmit={submit} noValidate>
            <div className="days" role="tablist" aria-label="Choose a day">
              {days.map((d, n) => (
                <button type="button" key={n} role="tab" aria-selected={day === n} className={`day ${day === n ? 'sel' : ''}`} onClick={() => { setDay(n); setHour(null) }}>
                  <small>{d.wd}</small><b>{d.d}</b><small>{MONTHS[d.m]}</small>
                </button>
              ))}
            </div>
            <div className="slots" role="group" aria-label="Choose a time">
              {SLOT_HOURS.map(h => (
                <button type="button" key={h} className={`slot ${hour === h ? 'sel' : ''}`} onClick={() => { setHour(h); toast(`Selected ${local(h)}`) }}>
                  {local(h)}
                </button>
              ))}
            </div>
            <small className="count">Shown in {tz}. Our working hours are 9:00 to 18:00 IST.</small>
            {errors.slot && <small className="err">{errors.slot}</small>}

            <div className="two">
              <div className="field">
                <label htmlFor="bname">Name</label>
                <input id="bname" value={f.name} onChange={set('name')} aria-invalid={!!errors.name} />
                {errors.name && <small className="err">{errors.name}</small>}
              </div>
              <div className="field">
                <label htmlFor="bemail">Email</label>
                <input id="bemail" type="email" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} />
                {errors.email && <small className="err">{errors.email}</small>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="bphone">Contact number</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <select aria-label="Country code" style={{ width: 150 }} value={f.code} onChange={set('code')}>
                  {[['+91', 'India'], ['+1', 'US / Canada'], ['+44', 'UK'], ['+49', 'Germany'], ['+33', 'France'], ['+31', 'Netherlands'], ['+353', 'Ireland'], ['+971', 'UAE'], ['+65', 'Singapore'], ['+61', 'Australia']].map(([c, n]) => <option key={c} value={c}>{c} {n}</option>)}
                </select>
                <input id="bphone" type="tel" value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />
              </div>
              {errors.phone && <small className="err">{errors.phone}</small>}
            </div>
            <div className="field">
              <label htmlFor="btopic">What would you like to discuss?</label>
              <select id="btopic" value={f.topic} onChange={set('topic')}>
                {SERVICES.map(s => <option key={s.id}>{s.title}</option>)}
                <option>Something else</option>
              </select>
            </div>
            <button className="btn" type="submit" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending...' : hour === null ? 'Request this call' : `Request call on ${localDay(hour)}, ${local(hour)}`}
            </button>
            {state === 'error' && (
              <div className="alert" role="alert">
                Sorry, we couldn't send your request right now. Please email us at <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> with your preferred time.
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  )
}

/* ---------- faq ---------- */
function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq">
      <div className="wrap narrow">
        <Reveal>
          <SplitText text="Frequently Asked Questions" />
          <p className="sub">Quick answers before you get in touch.</p>
        </Reveal>
        <div className="faq">
          {FAQS.map((f, n) => (
            <div key={f.q} className={`faq-item ${open === n ? 'open' : ''}`}>
              <button className="faq-q" aria-expanded={open === n} onClick={() => setOpen(open === n ? -1 : n)}>
                {f.q}<span className="plus">{open === n ? '−' : '+'}</span>
              </button>
              <div className="faq-a"><p>{f.a}</p></div>
            </div>
          ))}
        </div>
        <Reveal>
          <div className="faq-cta">
            <span>Did not find your answer?</span>
            <button className="btn sm" onClick={() => go('contact')}>Ask us directly</button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- contact ---------- */
const EMPTY = { name: '', email: '', message: '', _gotcha: '' }

function Contact({ service, setService, prefill, clearPrefill }) {
  const [f, setF] = useState(EMPTY)
  useEffect(() => {
    if (!prefill) return
    setF(x => ({ ...x, message: prefill }))
    clearPrefill()
    setTimeout(() => document.getElementById('message')?.focus({ preventScroll: true }), 700)
  }, [prefill])
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | ok | error
  const set = k => e => setF({ ...f, [k]: e.target.value })

  const validate = () => {
    const er = {}
    if (f.name.trim().length < 2) er.name = 'Please enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Please enter a valid email address.'
    if (f.message.trim().length < 10) er.message = 'Please tell us a little more (at least 10 characters).'
    return er
  }

  const submit = async e => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length) return
    if (f._gotcha) { setState('ok'); return } // bots
    setState('sending')
    const ok = await sendToServer({ name: f.name, email: f.email, message: f.message, service, _subject: 'New enquiry' })
    setState(ok ? 'ok' : 'error')
    if (ok) { setF(EMPTY); burstAtCenter() }
  }

  return (
    <section id="contact">
      <div className="wrap contact-grid">
        <Reveal>
          <SplitText text="Get in Touch" />
          <p className="sub">Tell us about your project and we'll respond within 24 hours.</p>
          <ul className="info">
            <li><b>Managing Director</b><span>{COMPANY.md}</span></li>
            <li><b>Email</b><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
            {COMPANY.phone && <li><b>Mobile</b><a href={`tel:${COMPANY.phone.replace(/\s/g, '')}`}>{COMPANY.phone}</a></li>}
            <li><b>Location</b><span>{COMPANY.location}</span></li>
            <li><b>Hours</b><span>Mon–Fri, 9:00–18:00 IST (flexible for overlap with Europe and the US)</span></li>
            <li><b>LinkedIn</b><a href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer">Shree Gajanan Technologies</a></li>
          </ul>
        </Reveal>

        {state === 'ok' ? (
          <div className="thanks" role="status">
            <div className="check">✓</div>
            <h3>Thank you!</h3>
            <p>Your message has been sent. We will get back to you within 24 hours.</p>
            <button className="btn ghost" onClick={() => setState('idle')}>Send another message</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <input type="text" name="_gotcha" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f._gotcha} onChange={set('_gotcha')} />
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" value={f.name} onChange={set('name')} aria-invalid={!!errors.name} />
              {errors.name && <small className="err">{errors.name}</small>}
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} />
              {errors.email && <small className="err">{errors.email}</small>}
            </div>
            <div className="field">
              <label htmlFor="service">Service needed</label>
              <select id="service" value={service} onChange={e => setService(e.target.value)}>
                {SERVICES.map(s => <option key={s.id}>{s.title}</option>)}
                <option>Other</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="message">Project details</label>
              <textarea id="message" value={f.message} onChange={set('message')} maxLength={1500} aria-invalid={!!errors.message} />
              <div className="row"><small className="err">{errors.message || ''}</small><small className="count">{f.message.length}/1500</small></div>
            </div>
            <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending...' : 'Send Message'}</button>
            {state === 'error' && (
              <div className="alert" role="alert">
                Sorry, we couldn't send your message right now. Please email us directly at <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  )
}

/* ---------- careers ---------- */
const GENERAL = 'General application (no specific role)'

// A job is shown only if it is open and its closing date (if any) has not passed.
const isLive = j => j.open !== false && (!j.closes || new Date(`${j.closes}T23:59:59`) >= new Date())
const LIVE_JOBS = JOBS.filter(isLive).sort((a, b) => b.posted.localeCompare(a.posted))

const daysSince = iso => Math.floor((Date.now() - new Date(`${iso}T00:00:00`).getTime()) / 86400000)
const isNew = j => daysSince(j.posted) <= 14
const fmtDate = iso => { const [y, m, d] = iso.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}` }
function postedLabel(iso) {
  const n = daysSince(iso)
  if (n <= 0) return 'Posted today'
  if (n === 1) return 'Posted yesterday'
  if (n < 30) return `Posted ${n} days ago`
  const m = Math.floor(n / 30)
  return `Posted ${m} month${m > 1 ? 's' : ''} ago`
}

function JobMeta({ job }) {
  return (
    <div className="job-meta">
      <span>{job.type}</span><span>{job.mode}</span><span>{job.location}</span><span>{job.experience}</span>
    </div>
  )
}

function JobModal({ job, onClose, onApply }) {
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [])
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal wide" role="dialog" aria-modal="true" aria-label={job.title} onClick={e => e.stopPropagation()}>
        <button className="icon-btn close" onClick={onClose} aria-label="Close">✕</button>
        <span className="tag">{job.dept}</span>
        <h3>{job.title}</h3>
        <JobMeta job={job} />
        <p className="text">{job.about}</p>
        <h4>What you will do</h4>
        <ul className="ticks">{job.does.map(x => <li key={x}>{x}</li>)}</ul>
        <h4>What we are looking for</h4>
        <ul className="ticks">{job.needs.map(x => <li key={x}>{x}</li>)}</ul>
        {job.nice?.length > 0 && (
          <>
            <h4>Nice to have</h4>
            <ul className="ticks">{job.nice.map(x => <li key={x}>{x}</li>)}</ul>
          </>
        )}
        <div className="modal-foot">
          <p className="job-note">{postedLabel(job.posted)}{job.closes ? `. Apply by ${fmtDate(job.closes)}.` : '.'}</p>
          <button className="btn" onClick={() => onApply(job)}>Apply for this role</button>
        </div>
      </div>
    </div>
  )
}

function CareerApply({ role, setRole }) {
  const EMPTY_APP = { name: '', email: '', phone: '', link: '', message: '', _gotcha: '' }
  const [f, setF] = useState(EMPTY_APP)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | ok | error
  const roles = [...LIVE_JOBS.map(j => j.title), GENERAL]
  const value = roles.includes(role) ? role : GENERAL
  const set = k => e => setF({ ...f, [k]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    const er = {}
    if (f.name.trim().length < 2) er.name = 'Please enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Please enter a valid email address.'
    if (f.phone && f.phone.replace(/\D/g, '').length < 7) er.phone = 'Please enter a valid phone number or leave it empty.'
    if (!/^https?:\/\/\S+\.\S+/i.test(f.link.trim())) er.link = 'Please add a link that starts with https:// (resume, portfolio or LinkedIn).'
    setErrors(er)
    if (Object.keys(er).length) return
    if (f._gotcha) { setState('ok'); return } // bots
    setState('sending')
    const ok = await sendToServer({
      name: f.name, email: f.email, phone: f.phone, role: value,
      resume_or_portfolio_link: f.link, message: f.message,
      _subject: `Job application: ${value}`,
    })
    setState(ok ? 'ok' : 'error')
    if (ok) setF(EMPTY_APP)
  }

  if (state === 'ok') {
    return (
      <div className="thanks" role="status">
        <div className="check">✓</div>
        <h3>Application received</h3>
        <p>Thank you for applying for “{value}”. We read every application and will reply within 5 working days.</p>
        <button className="btn ghost" onClick={() => setState('idle')}>Apply for another role</button>
      </div>
    )
  }

  return (
    <form className="book" onSubmit={submit} noValidate aria-label="Job application">
      <input type="text" name="_gotcha" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f._gotcha} onChange={set('_gotcha')} />
      <div className="field">
        <label htmlFor="arole">Role you are applying for</label>
        <select id="arole" value={value} onChange={e => setRole(e.target.value)}>
          {roles.map(r => <option key={r}>{r}</option>)}
        </select>
      </div>
      <div className="two">
        <div className="field">
          <label htmlFor="aname">Full name</label>
          <input id="aname" value={f.name} onChange={set('name')} aria-invalid={!!errors.name} />
          {errors.name && <small className="err">{errors.name}</small>}
        </div>
        <div className="field">
          <label htmlFor="aemail">Email</label>
          <input id="aemail" type="email" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} />
          {errors.email && <small className="err">{errors.email}</small>}
        </div>
      </div>
      <div className="two">
        <div className="field">
          <label htmlFor="aphone">Phone or WhatsApp (optional)</label>
          <input id="aphone" type="tel" value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />
          {errors.phone && <small className="err">{errors.phone}</small>}
        </div>
        <div className="field">
          <label htmlFor="alink">Link to resume or portfolio</label>
          <input id="alink" type="url" placeholder="https://" value={f.link} onChange={set('link')} aria-invalid={!!errors.link} />
          {errors.link && <small className="err">{errors.link}</small>}
        </div>
      </div>
      <small className="count" style={{ marginLeft: 0 }}>Use a Google Drive, Dropbox or LinkedIn link. Make sure anyone with the link can view it.</small>
      <div className="field">
        <label htmlFor="amsg">Why this role? (optional)</label>
        <textarea id="amsg" value={f.message} onChange={set('message')} maxLength={1000} />
        <div className="row"><span /><small className="count">{f.message.length}/1000</small></div>
      </div>
      <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending...' : 'Submit application'}</button>
      {state === 'error' && (
        <div className="alert" role="alert">
          Sorry, we couldn't send your application right now. Please email your details and link to{' '}
          <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(`Job application: ${value}`)}`}>{COMPANY.email}</a>.
        </div>
      )}
    </form>
  )
}

function Careers({ role, setRole }) {
  const [dept, setDept] = useState('All')
  const [type, setType] = useState(JOB_TYPES[0])
  const [mode, setMode] = useState(JOB_MODES[0])
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)

  const depts = JOB_DEPARTMENTS.filter(d => d === 'All' || LIVE_JOBS.some(j => j.dept === d))
  const count = d => (d === 'All' ? LIVE_JOBS.length : LIVE_JOBS.filter(j => j.dept === d).length)
  const query = q.trim().toLowerCase()
  const list = LIVE_JOBS.filter(j =>
    (dept === 'All' || j.dept === dept) &&
    (type === JOB_TYPES[0] || j.type === type) &&
    (mode === JOB_MODES[0] || j.mode === mode) &&
    (!query || `${j.title} ${j.summary} ${j.dept} ${j.location}`.toLowerCase().includes(query))
  )
  const filtered = dept !== 'All' || type !== JOB_TYPES[0] || mode !== JOB_MODES[0] || query !== ''
  const reset = () => { setDept('All'); setType(JOB_TYPES[0]); setMode(JOB_MODES[0]); setQ('') }
  const apply = j => { setRole(j.title); setOpen(null); go('apply'); toast(`Applying for ${j.title}`) }

  return (
    <section id="careers" className="alt">
      <div className="wrap">
        <Reveal>
          <SplitText text="Careers" />
          <p className="sub">Join a small, hands-on team that builds and runs the digital side of other businesses. {LIVE_JOBS.length > 0 ? `We have ${LIVE_JOBS.length} open ${LIVE_JOBS.length === 1 ? 'role' : 'roles'} right now.` : 'We have no open roles right now, but we always like to hear from good people.'}</p>
        </Reveal>

        <div className="grid perks">
          {PERKS.map((p, n) => (
            <Reveal key={p.title} delay={n * 70}>
              <Tilt className="card"><h3>{p.title}</h3><p>{p.text}</p></Tilt>
            </Reveal>
          ))}
        </div>

        {LIVE_JOBS.length > 0 && (
          <>
            <h3 className="mt" id="openings">Open positions</h3>
            <div className="filters" role="tablist" aria-label="Filter by department">
              {depts.map(d => (
                <button key={d} role="tab" aria-selected={dept === d} className={`chip ${dept === d ? 'sel' : ''}`} onClick={() => setDept(d)}>
                  {d} <span className="chip-n">{count(d)}</span>
                </button>
              ))}
            </div>
            <div className="career-tools">
              <label className="sr" htmlFor="jobsearch">Search roles</label>
              <input id="jobsearch" type="search" placeholder="Search roles, for example React or SEO" value={q} onChange={e => setQ(e.target.value)} />
              <label className="sr" htmlFor="jobtype">Job type</label>
              <select id="jobtype" value={type} onChange={e => setType(e.target.value)}>{JOB_TYPES.map(t => <option key={t}>{t}</option>)}</select>
              <label className="sr" htmlFor="jobmode">Work location</label>
              <select id="jobmode" value={mode} onChange={e => setMode(e.target.value)}>{JOB_MODES.map(m => <option key={m}>{m}</option>)}</select>
              {filtered && <button className="btn ghost sm" onClick={reset}>Clear filters</button>}
            </div>
            <p className="count job-count" role="status" aria-live="polite">Showing {list.length} of {LIVE_JOBS.length} {LIVE_JOBS.length === 1 ? 'role' : 'roles'}</p>

            {list.length > 0 ? (
              <div className="grid jobs" key={`${dept}|${type}|${mode}|${query}`}>
                {list.map((j, n) => (
                  <Tilt as="button" key={j.id} className="card job" style={{ animationDelay: `${n * 60}ms` }} onClick={() => setOpen(j)}>
                    <span className="job-tags">
                      <span className="tag">{j.dept}</span>
                      {isNew(j) && <span className="tag new">New</span>}
                    </span>
                    <h3>{j.title}</h3>
                    <p>{j.summary}</p>
                    <JobMeta job={j} />
                    <span className="job-foot">
                      <small>{postedLabel(j.posted)}{j.closes ? `. Apply by ${fmtDate(j.closes)}` : ''}</small>
                      <span className="more">View details <i className="arr">→</i></span>
                    </span>
                  </Tilt>
                ))}
              </div>
            ) : (
              <div className="empty">
                <h3>No roles match your search</h3>
                <p>Try a different filter, or send us a general application and we will keep it on file.</p>
                <div className="actions">
                  <button className="btn ghost sm" onClick={reset}>Clear filters</button>
                  <button className="btn sm" onClick={() => { setRole(GENERAL); go('apply') }}>Send a general application</button>
                </div>
              </div>
            )}
          </>
        )}

        <Reveal>
          <h3 className="mt">How we hire</h3>
        </Reveal>
        <ol className="hire" data-stagger>
          {HIRING_STEPS.map((s, n) => (
            <li key={s.title} style={{ '--i': n }}>
              <span className="num">{n + 1}</span>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="narrow-box" id="apply">
          <Reveal>
            <h3 className="mt">Apply now</h3>
            <p className="text">Choose a role, or send a general application if nothing fits yet.</p>
          </Reveal>
          <CareerApply role={role} setRole={setRole} />
        </div>
      </div>
      {open && <JobModal job={open} onClose={() => setOpen(null)} onApply={apply} />}
    </section>
  )
}

/* ---------- gallery ---------- */
const GALLERY_MAINTENANCE = true // set to false to show the photos again

function Gallery() {
  if (!GALLERY_MAINTENANCE) return <GalleryPhotos />
  return (
    <section id="gallery">
      <div className="wrap narrow" style={{ textAlign: 'center' }}>
        <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="Maintenance">
          <circle cx="60" cy="60" r="56" fill="none" stroke="var(--accent)" strokeWidth="4" />
          <g>
            <circle cx="60" cy="60" r="24" fill="none" stroke="var(--accent)" strokeWidth="10" />
            <circle cx="60" cy="60" r="33" fill="none" stroke="var(--accent)" strokeWidth="9" strokeDasharray="12 13.9" />
            {!reduceMotion() && <animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="6s" repeatCount="indefinite" />}
          </g>
        </svg>
        <h2>Gallery is under maintenance</h2>
        <p className="sub">We are updating our photos. Please visit again soon.</p>
        <button className="btn ghost" onClick={() => openPage('home')}>Back to home</button>
      </div>
    </section>
  )
}

function GalleryPhotos() {
  const [cat, setCat] = useState('All')
  const [openIdx, setOpenIdx] = useState(-1)
  const items = GALLERY.filter(g => cat === 'All' || g.cat === cat)
  const step = d => setOpenIdx(i => (i + d + items.length) % items.length)
  useEffect(() => {
    if (openIdx < 0) return
    const on = e => {
      if (e.key === 'Escape') setOpenIdx(-1)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', on)
    return () => { window.removeEventListener('keydown', on); document.body.style.overflow = '' }
  }, [openIdx, items.length])
  const shown = openIdx >= 0 ? items[openIdx] : null
  const Pic = ({ g, big }) => g.src
    ? <img src={g.src} alt={g.title} loading="lazy" />
    : <div className={`gal-ph c-${GALLERY_CATS.indexOf(g.cat)} ${big ? 'big' : ''}`} role="img" aria-label={g.title}><span>{g.cat}</span></div>
  return (
    <section id="gallery" className="alt">
      <div className="wrap">
        <Reveal>
          <SplitText text="Gallery" />
          <p className="sub">A look at our work, our team and the moments in between.</p>
        </Reveal>
        <div className="gal-filters" role="tablist" aria-label="Gallery categories">
          {GALLERY_CATS.map(c => (
            <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? 'sel' : ''}`} onClick={() => { setCat(c); setOpenIdx(-1) }}>{c}</button>
          ))}
        </div>
        <div className="gal-grid">
          {items.map((g, i) => (
            <button key={g.title} className="gal-item" onClick={() => setOpenIdx(i)} aria-label={`Open ${g.title}`}>
              <Pic g={g} />
              <span className="gal-cap"><b>{g.title}</b><small>{g.cat}</small></span>
            </button>
          ))}
        </div>
        {!items.length && <p className="sub">Nothing in this category yet.</p>}
      </div>
      {shown && (
        <div className="gal-lb" role="dialog" aria-modal="true" aria-label={shown.title} onClick={() => setOpenIdx(-1)}>
          <figure onClick={e => e.stopPropagation()}>
            <Pic g={shown} big />
            <figcaption><b>{shown.title}</b><span>{shown.caption}</span></figcaption>
          </figure>
          <button className="gal-x" aria-label="Close" onClick={() => setOpenIdx(-1)}>✕</button>
          {items.length > 1 && <>
            <button className="gal-n prev" aria-label="Previous" onClick={e => { e.stopPropagation(); step(-1) }}>‹</button>
            <button className="gal-n next" aria-label="Next" onClick={e => { e.stopPropagation(); step(1) }}>›</button>
          </>}
        </div>
      )}
    </section>
  )
}

/* ---------- tech stack (between hero and "how we deliver") ---------- */
const techSlug = n => n.toLowerCase().replace('#', 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const TECH_ICONS = import.meta.glob('./assets/tech/*.svg', { eager: true, query: '?url', import: 'default' })
const techIcon = n => TECH_ICONS[`./assets/tech/${techSlug(n)}.svg`]
const TECH_ALL = TECH_GROUPS.flatMap((g, gi) => g.items.filter(([n]) => techIcon(n)).map(([n, u]) => ({ n, u, gi, c: g.color, g: g.name })))

function TechStack({ onPick }) {
  const [tab, setTab] = useState(1) // 0 = All, 1 = Languages (opens here), 2.. = other groups
  const [q, setQ] = useState('')
  const [sel, setSel] = useState([])
  const [flash, setFlash] = useState([])
  const gridRef = useRef(null)
  const qs = q.trim().toLowerCase()
  const match = t => !qs || t.n.toLowerCase().includes(qs) || t.g.toLowerCase().includes(qs)
  const count = i => TECH_ALL.filter(t => (i === 0 || t.gi === i - 1) && match(t)).length
  const list = TECH_ALL.filter(t => (tab === 0 || t.gi === tab - 1) && match(t))
  const order = [...TECH_GROUPS.map((_, k) => k + 1), 0]
  const label = i => (i === 0 ? 'All' : TECH_GROUPS[i - 1].name)
  const toggle = n => setSel(s => (s.includes(n) ? s.filter(x => x !== n) : [...s, n]))
  const preset = names => {
    setQ(''); setTab(0); setSel(names); setFlash(names)
    setTimeout(() => setFlash([]), 1000)
    setTimeout(() => gridRef.current?.querySelector('.tk.on')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }), 60)
  }
  const tilt = e => {
    if (e.pointerType === 'touch') return
    const b = e.currentTarget, r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    b.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(1) + 'deg'); b.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(1) + 'deg')
    b.style.setProperty('--mx', x * 100 + '%'); b.style.setProperty('--my', y * 100 + '%')
  }
  const untilt = e => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }
  return (
    <section id="tech" className="alt tech-sec">
      <div className="wrap">
        <Reveal>
          <div className="tk-head">
            <span className="svc-eyebrow">What we work with</span>
            <SplitText text="Our tech stack" />
            <p className="sub">Search, filter, or pick the technologies you want for your project and we will take it from there.</p>
          </div>
        </Reveal>
        <div className="tk-tools">
          <div className={`tk-search ${q ? 'has' : ''}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search a technology, for example docker" aria-label="Search technologies" autoComplete="off" />
            {q && <button className="x" aria-label="Clear search" onClick={() => setQ('')}>✕</button>}
          </div>
          <div className="tk-presets">
            <span>Try a ready stack:</span>
            {TECH_PRESETS.map(([name, names]) => <button key={name} className="tk-pre" onClick={() => preset(names)}>{name}</button>)}
          </div>
        </div>
        <div className="tk-tabs" role="tablist" aria-label="Technology groups">
          {order.map(i => {
            const n = count(i)
            return <button key={i} role="tab" aria-selected={tab === i} className={`tk-tab ${tab === i ? 'sel' : ''} ${n ? '' : 'zero'}`} onClick={() => setTab(i)}>{label(i)}<b>{n}</b></button>
          })}
        </div>
        <div className="tk-grid" ref={gridRef} key={tab}>
          {list.length ? list.map((t, i) => {
            const on = sel.includes(t.n)
            return (
              <button key={t.n} className={`tk ${on ? 'on' : ''} ${flash.includes(t.n) ? 'flash' : ''}`} style={{ '--c': t.c, '--i': Math.min(i, 24) }}
                aria-pressed={on} onClick={() => toggle(t.n)} onPointerMove={tilt} onPointerLeave={untilt}>
                <span className="tk-ck">✓</span>
                <span className="tk-lg"><img src={techIcon(t.n)} alt="" draggable="false" loading="lazy" /></span>
                <span className="tk-nm">{t.n}</span>
                <span className="tk-us">{t.u}</span>
              </button>
            )
          }) : <div className="tk-empty">No technology matches “{q}”. Try another word, or <a href="#tech" onClick={e => { e.preventDefault(); setQ('') }}>reset search</a>.</div>}
        </div>
        <p className="tk-stat">Showing {list.length} of {TECH_ALL.length} technologies. Click a logo to add it to your project list.</p>
      </div>
      <div className={`tk-tray ${sel.length ? 'show' : ''}`} aria-hidden={!sel.length}>
        <div className="tk-tin">
          <span className="tk-cnt">{sel.length} selected</span>
          <div className="tk-tl">
            {sel.map(n => <span className="tk-sc" key={n}><img src={techIcon(n)} alt="" />{n}<button aria-label={`Remove ${n}`} onClick={() => toggle(n)}>✕</button></span>)}
          </div>
          <button className="btn ghost sm" onClick={() => setSel([])}>Clear</button>
          <button className="btn sm" onClick={() => { onPick(sel); setSel([]) }}>Discuss these with us</button>
        </div>
      </div>
    </section>
  )
}

/* ---------- footer + back to top ---------- */
function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <span className="foot-brand"><img src={logo} alt="" />© {new Date().getFullYear()} {COMPANY.legal}. All rights reserved.</span>
        <span className="foot-links">
          <a href="#/gallery" onClick={e => { e.preventDefault(); go('gallery') }}>Gallery</a>
          <a href="#/careers" onClick={e => { e.preventDefault(); go('careers') }}>Careers</a>
          <a href="#/faq" onClick={e => { e.preventDefault(); go('faq') }}>FAQ</a>
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
        </span>
      </div>
    </footer>
  )
}

function ToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return show ? <button className="to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button> : null
}

/* ---------- app ---------- */
export default function App() {
  const [theme, toggleTheme] = useTheme()
  const [page, setPage] = useState(router.page)
  const sectionActive = useActiveSection(['tech', 'delivery', 'services', 'why', 'contact', 'about'], page)
  const active = page === 'home' ? sectionActive : page
  useSectionTransitions(page)
  useEffect(() => {
    const on = () => { router.page = pageFromHash(); setPage(router.page) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    const p = router.pending
    router.pending = null
    if (p) setTimeout(() => document.getElementById(p)?.scrollIntoView({ behavior: 'smooth' }), 80)
    else window.scrollTo(0, 0)
  }, [page])
  const [service, setService] = useState(SERVICES[0].title)
  const [role, setRole] = useState(GENERAL)
  const [splash, setSplash] = useState(() => {
    if (reduceMotion()) return false
    try { return !sessionStorage.getItem('splashSeen') } catch { return true }
  })
  const endSplash = () => {
    setSplash(false)
    try { sessionStorage.setItem('splashSeen', '1') } catch {}
  }

  const [openId, setOpenId] = useState(null)
  const [prefill, setPrefill] = useState('')
  useClickFx()

  const requestService = s => { setService(s.title); go('contact'); toast(`${s.title} selected in the form`) }
  const pickTech = names => {
    setPrefill(`Hello, we would like to discuss a project using: ${names.join(', ')}.`)
    go('contact'); toast(`Enquiry started with ${names.length} technologies`)
  }
  const pickIndustry = i => {
    setPrefill(`Hello, our business is in ${i.toLowerCase()} and we would like help with: `)
    go('contact'); toast(`Enquiry started for ${i}`)
  }

  return (
    <>
      {splash && <Splash onDone={endSplash} />}
      <ScrollProgress />
      <CursorGlow />
      <Header theme={theme} toggleTheme={toggleTheme} active={active} />
      {page === 'careers' && <main className="subpage"><Careers role={role} setRole={setRole} /></main>}
      {page === 'faq' && <main className="subpage"><FAQ /></main>}
      {page === 'admin' && <main className="subpage"><Admin /></main>}
      {page === 'book' && <main className="subpage"><BookCall /></main>}
      {page === 'gallery' && <main className="subpage"><Gallery /></main>}
      {page === 'home' && (
        <main>
          <Hero delayed={splash} onOpenService={setOpenId} />
          <TechStack onPick={pickTech} />
          <Delivery />
          <Services onRequest={requestService} openId={openId} clearOpenId={() => setOpenId(null)} />
          <Why onIndustry={pickIndustry} />
          <Contact service={service} setService={setService} prefill={prefill} clearPrefill={() => setPrefill('')} />
          <About />
        </main>
      )}
      <Footer />
      {page === 'home' && <SideDots active={active} />}
      <WhatsApp />
      <ToTop />
      <Toasts />
    </>
  )
}
