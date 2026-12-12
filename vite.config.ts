import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Served from the root of meetthefishers.com (GitHub Pages custom domain, see public/CNAME).
  base: '/',
})
