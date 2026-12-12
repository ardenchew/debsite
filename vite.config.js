import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    // Served from ardenchew.github.io/debsite/. Change to '/' when the site moves to a custom domain.
    base: '/debsite/',
});
