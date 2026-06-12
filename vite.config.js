import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vitePluginVuePugIndentFix from "vite-plugin-vue-pug-indent-fix"

// https://vitejs.dev/config/
export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @import "./src/styles/mobile.scss";
          @import "./src/styles/stats.scss";
        `
      }
    }
  },
  plugins: [vitePluginVuePugIndentFix(), vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  base: '' // для сервера
  // base: '/platform/'
})
