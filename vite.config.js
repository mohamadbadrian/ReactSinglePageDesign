import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // مسیر نسبی تا خروجی build روی هر هاست/زیرپوشه‌ای کار کند
  base: './',
  plugins: [react(), tailwindcss()],
})
