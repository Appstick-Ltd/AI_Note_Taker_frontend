import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['three', 'react', 'react-dom'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          // React must live in its own chunk: otherwise Rollup folds it into
          // the `three` chunk (its unassigned deps follow it), and the entry
          // then has to download all of three.js up front just to get React.
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) {
            return 'react';
          }
          if (id.includes('node_modules/three') || id.includes('@react-three')) {
            return 'three';
          }
          return undefined;
        },
      },
    },
    // The `three` chunk (~930 kB raw, ~250 kB gzip) is only ever loaded lazily.
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 5173,
  },
});
