import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { defineConfig } from 'vite'

const inventory = JSON.parse(readFileSync(new URL('./src/photo-inventory.json', import.meta.url), 'utf8'))
const lead = inventory.photos.find(photo => photo.id === inventory.home[0])
const share = lead.sources[1] ?? lead.sources[0]
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

export default defineConfig({
  base: './',
  build: { copyPublicDir: false },
  plugins: [{
    name: 'portfolio-public-assets',
    transformIndexHtml(html) {
      const base = process.env.PORTFOLIO_PUBLIC_URL
      const image = base ? new URL(share.path, base.endsWith('/') ? base : base + '/').href : './' + share.path
      return html.replace('%SHARE_IMAGE%', escape(image)).replace('%SHARE_ALT%', escape(lead.alt))
    },
    writeBundle({ dir }) {
      for (const photo of inventory.photos) {
        for (const source of [...photo.sources, ...(photo.originalPath ? [{ path: photo.originalPath }] : [])]) {
          const destination = resolve(dir, source.path)
          mkdirSync(dirname(destination), { recursive: true })
          copyFileSync(resolve('public', source.path), destination)
        }
      }
    },
  }],
})
