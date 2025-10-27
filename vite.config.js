import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    define: {global: "window"} 
  },
  optimizeDeps: {
    include: ['pouchdb']
  },
  build: {
    commonjsOptions: {
      include: [/pouchdb/, /node_modules/]
    }
  }
})
