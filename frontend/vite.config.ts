import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { iframeErrorPropagation } from './vite-plugin-iframe-errors.ts';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss(), iframeErrorPropagation()],
    define: {
        'import.meta.env.VITE_USE_MOCK_DATA': JSON.stringify(process.env.VITE_USE_MOCK_DATA || 'true')
    },
    server: {
        allowedHosts: process.env.ALLOWED_HOSTS?.split(',') || true,
        host: '0.0.0.0',
        port: parseInt(process.env.PORT!) || 3000
    },
    base: './',
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src')
        }
    }
});
