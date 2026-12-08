import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  // Single bundle is fine for a local demo; Recharts makes it ~960 kB.
  build: { chunkSizeWarningLimit: 1200 },
})
