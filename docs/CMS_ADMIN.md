# CMS / Admin - MARV

## Acceso
Panel editorial: `https://marv.lat/admin`

Login con cuenta GitHub autorizada.

## Que puede editar
- Crear / editar / eliminar proyectos
- Subir / reemplazar imagenes de proyectos
- Publicar cambios en `main`

## Flujo de uso
1. Entrar a `/admin`.
2. Login con GitHub.
3. Abrir coleccion `Proyectos`.
4. Crear o editar.
5. Guardar y publicar.
6. Cloudflare Pages realiza redeploy automatico.

## Limpieza de imagenes huerfanas
```bash
pnpm run media:orphans:check
pnpm run media:orphans:clean
```

## Checklist rapido
- Verificar portada y thumbnail
- Confirmar slug URL
- Revisar stack, impacto y contenido markdown
- Comprobar render en `/proyectos/[slug]`
