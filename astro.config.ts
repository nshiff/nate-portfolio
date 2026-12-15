import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://nate-portfolio.onrender.com',
  // Canonical URLs end in a slash. This makes the dev server reject links that forget it.
  trailingSlash: 'always',
  integrations: [react()],
});
