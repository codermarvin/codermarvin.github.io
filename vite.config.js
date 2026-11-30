import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

const productionCspPlugin = {
  name: 'inject-production-csp',
  apply: 'build',
  transformIndexHtml(html, ctx) {
    if (ctx?.filename?.includes('sorrento')) {
      return html
    }
    const csp = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' https://codermarvin.github.io data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ')

    return html.replace(
      '<meta name="viewport"',
      `<meta http-equiv="Content-Security-Policy" content="${csp}" />\n  <meta name="viewport"`
    )
  },
}

export default defineConfig({
  plugins: [react(), productionCspPlugin],
  base: '/', // IMPORTANT for codermarvin.github.io
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        gallery: resolve(__dirname, 'sorrento/gallery/index.html'),
      },
    },
  },
})
