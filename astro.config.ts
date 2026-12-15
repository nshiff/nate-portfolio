import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://nate-portfolio.onrender.com',
  // Render serves project/01/index.html at /project/01/ only; without the slash it falls back
  // to the home page. This makes the dev server reject links that forget it.
  trailingSlash: 'always',
  integrations: [react()],
});
