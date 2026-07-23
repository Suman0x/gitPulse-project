import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const hmrEnabled = process.env.DISABLE_HMR !== 'true';
  const wsPort = process.env.WS_PORT || process.env.VITE_WS_PORT;

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      outDir: '../dist',
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            recharts: ['recharts'],
            motion: ['motion', 'motion/react']
          }
        }
      }
    },
    server: {
      hmr: hmrEnabled ? (wsPort ? { port: Number(wsPort) } : true) : false,
      watch: hmrEnabled ? {} : null,
    },
  };
});
