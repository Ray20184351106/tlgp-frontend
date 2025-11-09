import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  define: {
    global: 'window'
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    proxy: {
      // 统一通过网关转发所有 /api 请求
      '/api': {
        target: 'http://8.162.4.221:9000',
        changeOrigin: true
        // 保持原始路径 /api/... 不做重写
      }
    }
  }
})

