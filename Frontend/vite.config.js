import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The site's full address, for link previews: og:image has to be an absolute URL.
// On Vercel it comes from the production domain automatically. To use another
// address (a custom domain, say), set SITE_URL when building.
const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '')

function siteUrl() {
  return {
    name: 'site-url',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
    },
  }
}

export default defineConfig({
  plugins: [siteUrl(), react(), tailwindcss()],
  // The résumé PDF is imported from ../resume, outside this folder
  server: { fs: { allow: ['.', '../resume'] } },
})
