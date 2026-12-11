import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as data from './data.js'
import './styles.css'

async function start() {
  // apply content saved from the admin portal, before the website loads
  const saved = await fetch('/api/content').then(r => r.ok ? r.json() : {}).catch(() => ({}))
  window.__content = saved
  for (let [key, value] of Object.entries(saved)) {
    const target = data[key]
    if (Array.isArray(value)) value = value.filter(x => !x?.hidden)
    if (Array.isArray(target)) target.splice(0, target.length, ...value)
    else if (target) Object.assign(target, value)
  }
  const [{ default: App }, { default: Admin }] = await Promise.all([import('./App.jsx'), import('./Admin.jsx')])
  const isAdmin = () => location.hash.startsWith('#/admin')
  function Root() {
    const [admin, setAdmin] = useState(isAdmin)
    useEffect(() => {
      const on = () => setAdmin(isAdmin())
      addEventListener('hashchange', on)
      return () => removeEventListener('hashchange', on)
    }, [])
    return admin ? <Admin /> : <App />
  }
  createRoot(document.getElementById('root')).render(<Root />)
}
start()
