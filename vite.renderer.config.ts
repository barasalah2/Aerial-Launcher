import { TanStackRouterVite } from '@tanstack/router-vite-plugin'
import { defineConfig } from 'vite'

import { onwarn } from './vite.base.config'

// https://vitejs.dev/config
export default defineConfig({
  // Generates routeTree.gen.ts before the renderer, which imports it, is
  // bundled (in the main/preload builds it could run too late)
  plugins: [TanStackRouterVite()],
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      onwarn,
    },
  },
  server: {
    watch: {
      // Packaging writes to out/, which would reload the dev app
      ignored: ['**/out/**', '**/.git/**'],
    },
  },
})
