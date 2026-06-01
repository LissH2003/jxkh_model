import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [
    vue(),
    // 🔴 红队专用访问日志插件
    {
      name: 'log-access',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress
          console.log(`[${new Date().toLocaleTimeString()}] 🎯 猎物出现: ${ip} | 路径: ${req.url}`)
          next()
        })
      }
    }
  ],
  // 🔴 开发模式配置（你正在用的）
  server: {
    port: 5173,
    host: true,        // 允许局域网访问
    strictPort: true,
  },
  // preview 保留，但暂时不用
  preview: {
    port: 9527,
    host: true,
    strictPort: true,
  },
})
