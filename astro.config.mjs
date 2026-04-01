// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
  integrations: [
    react(),
    tailwind({
      // Apuntar al CSS global con las variables de Tailwind/shadcn
      applyBaseStyles: false,
    }),
  ],
});
