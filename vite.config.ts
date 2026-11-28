import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        // react (and jsx-runtime) in its own chunk, so three/r3f only load with the lazy Scene chunk
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules\/(react|react-dom|scheduler|zustand|use-sync-external-store)\//.test(id)) return 'react'
          if (/node_modules\/three\//.test(id)) return 'three'
          if (/node_modules\/(gsap|lenis)\//.test(id)) return 'motion'
          return 'r3f'
        },
      },
    },
  },
})
