import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // GitHub Pages uygulamayı .../fittingo/ adresinde açar.
  base: '/fittingo/',
  plugins: [
    react(),
    VitePWA({
      // Yeni sürüm arka planda iner, uygulama bir sonraki açılışta onu kullanır.
      registerType: 'autoUpdate',
      // Yazı tipi de telefona insin; yoksa internetsizken görünmez.
      workbox: { globPatterns: ['**/*.{js,css,html,woff2}'] },
      manifest: {
        name: 'Fittingo',
        short_name: 'Fittingo',
        description: 'Kişisel spor ve beslenme takibi',
        lang: 'tr',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffe3d1',
        icons: [
          { src: 'denge-180.png', sizes: '180x180', type: 'image/png' },
          { src: 'denge-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'denge-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'denge-maskeli-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
