import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Parallel sessions each get their own port through PORT (.claude/launch.json autoPort).
  server: {
    port: Number(globalThis.process?.env.PORT) || 5173,
    strictPort: Boolean(globalThis.process?.env.PORT),
  },
})
