import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { getBuildDefines, getOutDir, stripTestIdsPlugin } from './vite.shared';

export default defineConfig(({ mode }) => ({
  root: resolve(__dirname, 'src/popup'),
  base: './',
  publicDir: resolve(__dirname, 'public'),
  define: getBuildDefines(mode),
  plugins: [stripTestIdsPlugin(mode)],
  build: {
    outDir: getOutDir(mode),
    emptyOutDir: true,
    minify: mode === 'production' ? 'esbuild' : false,
    cssMinify: mode === 'production',
    sourcemap: mode !== 'production',
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/popup.html'),
      },
    },
  },
}));
