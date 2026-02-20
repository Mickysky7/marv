# MARV Website

Sitio corporativo y portafolio profesional de MARV (Miguel Angel Rodriguez Vivanco).

## Stack
- Astro 5 (static output)
- Tailwind 3 + CSS global con tokens
- Cloudflare Pages (hosting)
- Cloudflare Worker + Turnstile (formulario)
- Decap CMS (coleccion proyectos)

## Scripts
```bash
pnpm dev
pnpm lint
pnpm test
pnpm check
pnpm build
pnpm preview
pnpm run media:sync
pnpm run media:orphans:check
pnpm run media:orphans:clean
```

## Estructura relevante
- `src/pages/` paginas del sitio
- `src/content/proyectos/` casos editables via CMS
- `public/admin/` Decap CMS
- `workers/contact-api.js` Worker de formulario
- `workers/decap-auth.js` Worker OAuth para CMS
- `functions/api/contact.js` proxy same-origin de contacto
- `docs/` contexto, deploy e integraciones

## Deploy
Revisar `docs/DEPLOYMENT.md` para configurar Cloudflare Pages y Workers.
