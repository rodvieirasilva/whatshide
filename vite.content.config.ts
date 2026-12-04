import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { getBuildDefines, getOutDir } from './vite.shared';

export default defineConfig(({ mode }) => ({
  publicDir: false,
  define: getBuildDefines(mode),
  build: {
    outDir: getOutDir(mode),
    emptyOutDir: false,
    minify: mode === 'production' ? 'esbuild' : false,
    sourcemap: mode !== 'production',
    lib: {
      entry: resolve(__dirname, 'src/content/main.ts'),
      name: 'WhatsHideContent',
      formats: ['iife'],
      fileName: () => 'content.js',
    },
  },
}));
