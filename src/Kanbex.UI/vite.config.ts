import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** Dev-сервер витрины `@kanbex/ui`: `npm run dev --workspace @kanbex/ui`. */
export default defineConfig({
  root: fileURLToPath(new URL('./dev', import.meta.url)),
  plugins: [react()],
  server: {
    port: 5174,
  },
})
