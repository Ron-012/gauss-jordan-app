import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative asset paths let Live Server serve dist/index.html from any folder.
  base: './',
})
