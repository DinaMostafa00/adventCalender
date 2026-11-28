import { defineConfig } from 'vite';

// base './' = relative paths, so the site works on any GitHub Pages URL
// (username.github.io/repo-name/ or a custom domain) without changes.
export default defineConfig({
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 0 },
  test: { include: ['tests/**/*.test.js'] },
});
