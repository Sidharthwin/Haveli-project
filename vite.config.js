import { defineConfig } from 'vite';

// Minimal Vite config.
// - base './' so the built site works when opened from any sub-path
//   (GitHub Pages, a plain folder, etc.)
// - sourcemaps on so you can debug the real module files in the browser.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    sourcemap: true,
  },
});
