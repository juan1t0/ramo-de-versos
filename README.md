# ramo-de-versos

Un ramo de flores interactivo: cada flor guarda un poema.

Hecho con [Vite](https://vite.dev) y [GSAP](https://gsap.com) (animaciones). Las flores se dibujan
en SVG desde código, así que no hacen falta imágenes.

## Desarrollo

```bash
npm install
npm run dev       # servidor local con recarga automática
npm run build     # genera dist/
npm run preview   # sirve dist/ tal como quedará publicado
```

## Dónde editar

| Archivo | Qué contiene |
|---|---|
| `src/flores.js` | Las flores: título, poema, posición, colores y número de pétalos |
| `src/main.js` | Dibujo del ramo y animaciones |
| `src/style.css` | Colores, tipografías y estilo del poema |

Los saltos de línea (`\n`) dentro de un poema se respetan.

## Publicación

Cada push a `main` ejecuta `.github/workflows/deploy.yml`, que compila el sitio y lo publica en
GitHub Pages. Requisito, una sola vez: en el repo, *Settings → Pages → Source: GitHub Actions*.

URL: https://juan1t0.github.io/ramo-de-versos/
