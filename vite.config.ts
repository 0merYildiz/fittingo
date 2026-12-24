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
      manifest: {
        name: 'Fittingo',
        short_name: 'Fittingo',
        description: 'Kişisel spor ve beslenme takibi',
        lang: 'tr',
        display: 'standalone',
        background_color: '#f4f6f5',
        theme_color: '#f4f6f5',
        icons: [
          { src: 'simge-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'simge-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})
