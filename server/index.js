import express from 'express'
import { fileURLToPath } from 'node:url'
import app from './app.js'

app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))))
app.listen(process.env.PORT || 4000, () => console.log('Server running on http://localhost:4000'))
