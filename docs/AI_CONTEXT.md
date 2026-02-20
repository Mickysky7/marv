# AI Context - MARV

## Objetivo Del Proyecto
Sitio corporativo y portafolio profesional para MARV (Miguel Angel Rodriguez Vivanco) enfocado en captacion de oportunidades de consultoria y visibilidad de casos de impacto.

## Alcance Actual
- Frontend estatico en Astro 5 + Tailwind.
- Paginas publicas: /, /sobre-mi, /servicios, /proyectos, /proyectos/[slug], /contacto, /cv, /blog, /privacidad, /terminos.
- Hosting objetivo: Cloudflare Pages.
- API de contacto: Cloudflare Worker + proxy Pages Function + Turnstile.
- CMS opcional activo: Decap en /admin para coleccion proyectos.
- Dominio canonico: marv.lat.

## Restricciones Tecnicas
- Sitio estatico, sin backend propio.
- Formulario en endpoint same-origin /api/contact, con proxy a Worker externo.
- SEO canonico sin www, con redireccion desde www.

## Archivos Clave
- `src/pages/index.astro`: Home y schema ProfessionalService.
- `src/pages/proyectos/index.astro`: Listado de casos.
- `src/pages/proyectos/[slug].astro`: Detalle dinamico por slug.
- `src/content/config.ts`: Schema de coleccion proyectos.
- `src/layouts/BaseLayout.astro`: SEO global + analytics.
- `src/styles/global.css`: Tokens visuales y estilos globales.
- `functions/api/contact.js`: Proxy del formulario.
- `workers/contact-api.js`: Worker de envio email.
- `workers/decap-auth.js`: OAuth GitHub para Decap CMS.

## Decisiones De Diseno Vigentes
- Paleta activa:
  - Primary: #0B2A4A
  - Secondary: #0E8C8F
  - Accent: #F59E0B
- Tipografias:
  - Display/Base: Inter
  - Tecnica: JetBrains Mono
- Enfoque visual: industrial-tech sobrio, enfasis en legibilidad y conversion.

## Datos Del Cliente
- Marca: MARV
- Razon social: Miguel Angel Rodriguez Vivanco
- Email: miguel.rodriguez.vivanco@gmail.com
- WhatsApp: +56 9 9351 0736
- Ubicacion: Temuco, Chile
- LinkedIn: https://www.linkedin.com/in/mrodriguezvivanco/
- GitHub: https://github.com/Mickysky7

## Servicios
1. Transformacion Digital e Innovacion
2. Plataforma de Datos (Data Lake / Data Warehouse / Data Marts)
3. Integracion de Sistemas y Datos
4. Analitica y BI (Power BI)
5. Microsoft 365 / Power Platform
6. GIS e Inteligencia Territorial
7. Infraestructura y Operacion
8. Desarrollo Web / Portales

## Estado Actual Del Producto

### Implementado
- Estructura completa Astro + Tailwind.
- Paginas v1 definidas en alcance.
- Coleccion de proyectos con 3 casos iniciales.
- CMS Decap para editar proyectos.
- Formulario de contacto preparado para Worker + Turnstile.
- SEO tecnico base (canonical, OG, robots, sitemap, schema).
- CI de validacion (lint, test, check, build).

### Pendiente
- Despliegue de Cloudflare Pages y Workers.
- Configuracion real de variables de entorno y secretos.
- Publicacion de favicon/imagenes finales y foto profesional definitiva.
- Activacion de blog con posts reales.
- Habilitar descarga PDF real en /cv.

## Workflow / DoD
Cada cambio debe:
1. Actualizar `docs/CHANGELOG.md`.
2. Mantener coherencia visual y de contenido de marca.
3. Pasar `pnpm lint`, `pnpm test`, `pnpm check`, `pnpm build`.
4. Verificar responsive y navegacion principal.
