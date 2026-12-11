// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Yayın adresi. Kendi alan adı bağlandığında burası güncellenir
// (ör. 'https://rimakademi.com') — canonical, og:url ve sitemap bunu kullanır.
const SITE = process.env.SITE_URL ?? 'https://rimakademi.com';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  integrations: [react(), sitemap()],
});
