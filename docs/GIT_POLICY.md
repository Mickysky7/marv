# Politica Git (1 Dev, 2 Equipos)

## Objetivo
Mantener `dev` y `main` consistentes entre equipos, evitando subir versiones antiguas o romper produccion.

## Orden diario

### Caso normal
```bash
git checkout dev
git pull --ff-only origin dev
```

### Si hay cambios locales
```bash
git stash -u
git pull --ff-only origin dev
git stash pop
```

## Flujo recomendado
```bash
# empezar siempre desde dev actualizado
git checkout dev
git pull --ff-only origin dev

# trabajar y subir a dev
git add .
git commit -m "Descripcion"
git push origin dev
```

## Pasar a produccion
```bash
git checkout main
git pull --ff-only origin main
git merge dev
git push origin main
```
