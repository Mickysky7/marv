# Deployment - MARV

## Cloudflare Pages

### Build
- Framework: Astro
- Build command: `pnpm run build`
- Output directory: `dist`

### Dominio
- Canonico: `https://marv.lat`
- Redireccion: `https://www.marv.lat/*` -> `https://marv.lat/:splat` (301)

### Branches
| Rama | URL esperada |
|---|---|
| `main` | https://marv.lat |
| `dev` | https://<project>.pages.dev |

## Worker Formulario

### Archivo de referencia
- `wrangler.contact.example.toml`

### Variables en Pages
- `PUBLIC_TURNSTILE_SITE_KEY`
- `CONTACT_API_UPSTREAM`
- `PUBLIC_PLAUSIBLE_DOMAIN`
- `PUBLIC_PLAUSIBLE_SRC` (opcional)

### Variables en Worker de contacto
- `TURNSTILE_SECRET_KEY` (secret)
- `CONTACT_FROM_EMAIL`
- `CONTACT_TO_EMAIL`
- `CORS_ALLOW_ORIGINS`
- `CONTACT_DEBUG`

### Deploy sugerido
```bash
cp wrangler.contact.example.toml wrangler.contact.toml
pnpm dlx wrangler secret put TURNSTILE_SECRET_KEY --config wrangler.contact.toml
pnpm dlx wrangler deploy --config wrangler.contact.toml
```

## Worker OAuth Decap

### Archivo de referencia
- `wrangler.decap-auth.example.toml`

### Variables
- `GITHUB_OAUTH_ID`
- `GITHUB_OAUTH_SECRET` (secret)
- `GITHUB_REPO_PRIVATE`

### Deploy sugerido
```bash
cp wrangler.decap-auth.example.toml wrangler.decap-auth.toml
pnpm dlx wrangler secret put GITHUB_OAUTH_SECRET --config wrangler.decap-auth.toml
pnpm dlx wrangler deploy --config wrangler.decap-auth.toml
```

## Comandos locales
```bash
pnpm dev
pnpm lint
pnpm test
pnpm check
pnpm build
```
