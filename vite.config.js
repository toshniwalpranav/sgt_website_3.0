import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  base: './',
  server: { proxy: { '/api': 'http://localhost:4000' } },
  plugins: [react(), viteSingleFile()],
  build: { assetsInlineLimit: 100000000 },
})
