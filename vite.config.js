import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          'vendor-codemirror': [
            '@uiw/react-codemirror',
            '@codemirror/lang-cpp',
            '@codemirror/theme-one-dark',
          ],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
