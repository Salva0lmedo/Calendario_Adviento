# 🎄 Calendario de Adviento

Calendario de adviento interactivo. 24 puertas, una por día de diciembre. Cada puerta desbloquea sorpresa distinta: frase, curiosidad, acertijo, emojis o confeti. Puertas bloqueadas hasta que llega su día real (fecha del navegador del usuario).

Sin dependencias. HTML + CSS + JS puro.

## Archivos

- `index.html` — estructura
- `style.css` — estilos, nieve de fondo, animaciones
- `doors.js` — contenido de las 24 puertas (editá acá para personalizar)
- `script.js` — lógica de bloqueo por fecha, modal, confeti

## Probar local

Abrí `index.html` directo en el navegador. O servidor simple:

```
npx serve .
```

## Publicar en GitHub Pages

1. Crear repo nuevo en GitHub (ej. `CalendarioAdviento`).
2. En esta carpeta:

```
git init
git add .
git commit -m "Calendario de adviento inicial"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
git push -u origin main
```

3. En GitHub: **Settings → Pages → Source → Deploy from branch → main / (root)**.
4. Esperar ~1 min. Queda en `https://<tu-usuario>.github.io/<tu-repo>/`.

## Personalizar

Editá `doors.js`. Cada puerta:

```js
{ day: 5, type: "quote", data: "Tu mensaje acá" }
```

Tipos soportados: `quote`, `emoji`, `trivia` (`{q, a}`), `riddle` (`{q, a}`), `confetti`.
