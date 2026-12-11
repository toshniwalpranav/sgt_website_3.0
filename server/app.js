import express from 'express'
import fs from 'node:fs'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const here = p => fileURLToPath(new URL(p, import.meta.url))
import { neon } from '@neondatabase/serverless'
import { ADMIN_HASH } from './admin.js'

// Local: data is kept in server/db.json. On Vercel: in Postgres (DATABASE_URL).
const FILE = here('./db.json')
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null
const empty = () => ({ admins: [], leads: [], content: {} })

async function load() {
  let data, version
  if (sql) {
    await sql`create table if not exists store (id int primary key, version int not null, data jsonb not null)`
    await sql`insert into store values (1, 0, ${JSON.stringify(empty())}) on conflict (id) do nothing`
    ;[{ data, version }] = await sql`select data, version from store where id = 1`
  } else {
    if (process.env.VERCEL) throw new Error('DATABASE_URL is missing')
    data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : empty()
  }
  data.sessions ||= {}
  const main = data.admins.find(a => a.login === 'admin')
  if (main) main.hash = ADMIN_HASH
  else data.admins.unshift({ login: 'admin', name: 'Admin', photo: '', hash: ADMIN_HASH })
  return { data, version }
}
async function save({ data, version }) {
  if (!sql) return fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
  const rows = await sql`update store set data = ${JSON.stringify(data)}, version = version + 1 where id = 1 and version = ${version} returning id`
  if (!rows.length) throw new Error('conflict')
}
const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) => `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`
const check = (pw, h) => crypto.timingSafeEqual(Buffer.from(hash(pw, h.split(':')[0])), Buffer.from(h))
const text = (v, n = 3000) => String(v ?? '').slice(0, n)

const app = express()
app.use(express.json({ limit: '1mb' }))
app.set('trust proxy', 1)
const sha = t => crypto.createHash('sha256').update(String(t)).digest('hex')
app.use('/api', (req, res, next) => load().then(s => { req.store = s; req.db = s.data; next() })
  .catch(e => { console.error(e); res.status(500).json({ error: 'Database is not connected.' }) }))
const done = (req, res, body = {}) => save(req.store).then(() => res.json(body))
  .catch(() => res.status(500).json({ error: 'Could not save. Please try again.' }))
const hits = new Map()
const limit = (name, max) => (req, res, next) => {
  const k = name + req.ip, now = Date.now()
  const list = (hits.get(k) || []).filter(t => now - t < 600000)
  if (list.length >= max) return res.status(429).json({ error: 'Too many tries. Wait 10 minutes.' })
  hits.set(k, [...list, now]); next()
}
const sid = req => /sid=(\w+)/.exec(req.headers.cookie || '')?.[1]
const session = req => { const s = req.db.sessions[sha(sid(req))]; return s?.until > Date.now() ? s.login : null }
const auth = (req, res, next) => {
  req.admin = req.db.admins.find(a => a.login === session(req))
  req.admin ? next() : res.status(401).json({ error: 'Please log in.' })
}
const pub = a => ({ login: a.login, name: a.name, photo: a.photo })
const bad = (res, error) => res.status(400).json({ error })

app.get('/api/content', (req, res) => res.json(req.db.content))
app.post('/api/leads', limit('lead', 10), (req, res) => {
  const { _subject, ...rest } = req.body
  const fields = Object.fromEntries(Object.entries(rest).slice(0, 10).map(([k, v]) => [text(k, 40), text(v)]))
  const type = /^Call/.test(_subject) ? 'Book a call' : /^Job/.test(_subject) ? 'Job application' : 'Get in touch'
  req.db.leads.unshift({ id: crypto.randomUUID(), type, date: new Date().toISOString(), done: false, fields })
  done(req, res, { ok: true })
})
app.post('/api/login', limit('login', 10), (req, res) => {
  const a = req.db.admins.find(x => x.login === req.body.login)
  if (!a || !check(text(req.body.password, 200), a.hash)) return res.status(401).json({ error: 'Wrong login or password.' })
  const token = crypto.randomBytes(32).toString('hex')
  req.db.sessions[sha(token)] = { login: a.login, until: Date.now() + 8 * 3600000 }
  res.cookie('sid', token, { httpOnly: true, sameSite: 'strict', secure: req.secure })
  done(req, res, pub(a))
})
app.post('/api/logout', (req, res) => { delete req.db.sessions[sha(sid(req))]; res.clearCookie('sid'); done(req, res) })

app.use('/api/admin', auth)
app.get('/api/admin/me', (req, res) => res.json(pub(req.admin)))
app.put('/api/admin/me', (req, res) => {
  const { photo, password, current } = req.body
  if (password) {
    if (req.admin.login === 'admin') return bad(res, 'The main admin password is fixed.')
    if (!check(text(current, 200), req.admin.hash)) return bad(res, 'Current password is wrong.')
    if (password.length < 8) return bad(res, 'Password needs 8 or more characters.')
    req.admin.hash = hash(password)
  }
  if (photo?.startsWith('data:image/jpeg;base64,')) req.admin.photo = photo
  done(req, res, pub(req.admin))
})
app.get('/api/admin/admins', (req, res) => res.json(req.db.admins.map(pub)))
app.post('/api/admin/admins', (req, res) => {
  const login = text(req.body.login, 60).trim(), password = text(req.body.password, 200)
  if (!login || password.length < 8) return bad(res, 'Enter a login and a password of 8+ characters.')
  if (req.db.admins.some(a => a.login === login)) return bad(res, 'This login already exists.')
  req.db.admins.push({ login, name: text(req.body.name, 60) || login, photo: String(req.body.photo).startsWith('data:image/jpeg;base64,') ? req.body.photo : '', hash: hash(password) })
  done(req, res, {})
})
app.delete('/api/admin/admins/:login', (req, res) => {
  if (req.params.login === req.admin.login) return bad(res, 'You cannot remove yourself.')
  req.db.admins = req.db.admins.filter(a => a.login !== req.params.login); done(req, res, {})
})
app.get('/api/admin/leads', (req, res) => res.json(req.db.leads))
app.patch('/api/admin/leads/:id', (req, res) => {
  const l = req.db.leads.find(x => x.id === req.params.id)
  if (l && 'done' in req.body) l.done = !!req.body.done
  if (l && 'note' in req.body) l.note = text(req.body.note)
  done(req, res, {})
})
app.delete('/api/admin/leads/:id', (req, res) => { req.db.leads = req.db.leads.filter(l => l.id !== req.params.id); done(req, res, {}) })
app.put('/api/admin/content/:key', (req, res) => {
  if (!/^[A-Z_]+$/.test(req.params.key) || req.body.value === undefined) return bad(res, 'Invalid content.')
  req.db.content[req.params.key] = req.body.value; done(req, res, {})
})

export default app
