import { defineConfig } from 'vite';

// El código está en src/ y se compila en www/, que es lo que Capacitor copia a Android.
export default defineConfig({
  root: 'src',
  base: './',
  publicDir: 'public',
  build: { outDir: '../www', emptyOutDir: true, target: 'es2020', chunkSizeWarningLimit: 800 },
  server: { host: true }
});
