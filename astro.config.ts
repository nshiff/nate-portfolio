import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { redirects } from './src/redirects';

export default defineConfig({
  site: 'https://nate-portfolio.onrender.com',
  // Canonical URLs end in a slash. This makes the dev server reject links that forget it.
  trailingSlash: 'always',
  redirects,
  integrations: [react()],
});
