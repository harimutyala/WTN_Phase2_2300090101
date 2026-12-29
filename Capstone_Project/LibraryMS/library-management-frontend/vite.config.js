import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The backend's CORS rule allows exactly this origin, so fail rather than pick another port.
  server: { port: 5173, strictPort: true },
})
