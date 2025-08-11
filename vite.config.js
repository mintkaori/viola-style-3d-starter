import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// IMPORTANT: Replace YOUR_REPO_NAME with your GitHub repo name when deploying to GitHub Pages.
// Example: base: '/my-repo/'
export default defineConfig({
  plugins: [react()],
  base: '/YOUR_REPO_NAME/'
})
