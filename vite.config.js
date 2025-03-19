import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'react-toastify': path.resolve(__dirname, 'node_modules/react-toastify')
    }
  },
  css: {
    preprocessorOptions: {
      css: {
        additionalData: `@import "react-toastify/dist/ReactToastify.css";`
      }
    },
    postcss: './postcss.config.js',
  },
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.jsx?$/,
    exclude: [],
  }
});
