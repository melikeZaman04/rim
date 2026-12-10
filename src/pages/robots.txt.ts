import type { APIRoute } from 'astro';

// robots.txt, astro.config.mjs'deki `site` değerinden türetilir;
// alan adı değiştiğinde elle güncelleme gerekmez.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site).href;
  return new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
