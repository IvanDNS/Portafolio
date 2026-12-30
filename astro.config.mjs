import { defineConfig } from 'astro/config';

import tailwind from "@astrojs/tailwind";

// https://astro.build/config
export default defineConfig({
  integrations: [tailwind()],
  vite: {
    server: {
      // En Windows, compilar con el servidor de desarrollo abierto lo cerraba (EBUSY en dist/)
      watch: { ignored: ['**/dist/**'] },
    },
  },
});
