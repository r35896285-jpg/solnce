import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {proxy: {'/catalog-jpl': {target:'https://ssd.jpl.nasa.gov',changeOrigin:true,rewrite:p=>p.replace(/^\/catalog-jpl/,'')}, '/catalog-earth': {target:'https://celestrak.org',changeOrigin:true,rewrite:p=>p.replace(/^\/catalog-earth/,'')}}},
  preview: {proxy: {'/catalog-jpl': {target:'https://ssd.jpl.nasa.gov',changeOrigin:true,rewrite:p=>p.replace(/^\/catalog-jpl/,'')}, '/catalog-earth': {target:'https://celestrak.org',changeOrigin:true,rewrite:p=>p.replace(/^\/catalog-earth/,'')}}},
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
});
