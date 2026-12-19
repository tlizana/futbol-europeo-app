import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 800, // la librería de gráficos (Recharts) hace que el archivo sea más grande
  },
})
