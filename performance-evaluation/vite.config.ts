import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    host: true,
    strictPort: true,
  },
  preview: {
    port: 9527,
    host: true,
    strictPort: true,
  },
})
