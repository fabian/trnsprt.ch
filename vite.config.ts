import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    publicDir: false,
    build: {
        target: 'es2020',
        chunkSizeWarningLimit: 2000,
    },
});
