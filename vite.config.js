import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' para que el build funcione en cualquier alojamiento (raíz o subcarpeta).
export default defineConfig({ base: './', plugins: [react()] });
