import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const staticPages = ['', 'sobre-mi', 'servicios', 'proyectos', 'contacto', 'cv', 'blog', 'privacidad', 'terminos'];

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = site ?? new URL('https://marv.lat');
  const projects = await getCollection('proyectos');

  const dynamicProjectPages = projects.map((project) => `proyectos/${project.slug}`);
  const allPages = [...staticPages, ...dynamicProjectPages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.map((page) => `  <url><loc>${new URL(page, siteUrl)}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=UTF-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
