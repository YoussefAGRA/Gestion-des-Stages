import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174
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
    }
  }
});
