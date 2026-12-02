import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/chess-prep",
  preview: {
    port: 5173
  },
  test: {
    environment: "jsdom",
  },
})
