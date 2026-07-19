# build 101 — setup

Tres pasos: conectar el formulario, subir a GitHub, deployar en Vercel.

---

## 1. Conectar el formulario (elegí UNA opción)

### Opción A — Google Apps Script → Google Sheets (recomendada: gratis, sin límite)

1. Creá una Google Sheet nueva llamada `build101 inscripciones`.
2. Renombrá la pestaña (abajo a la izquierda) a `inscripciones`.
3. En la primera fila poné los encabezados: `fecha | nombre | email | rol | link`.
4. Menú **Extensiones → Apps Script**. Borrá lo que haya y pegá:

```js
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("inscripciones");
  const d = e.parameter;
  sheet.appendRow([new Date(), d.nombre, d.email, d.rol, d.link]);
  return ContentService.createTextOutput("ok");
}
```

5. Arriba a la derecha: **Implementar → Nueva implementación**.
   - Tipo: **Aplicación web**
   - Ejecutar como: **Yo**
   - Acceso: **Cualquier persona**  ← importante, si no el form no puede postear
6. Autorizá los permisos cuando lo pida (es tu propio script escribiendo en tu propia sheet).
7. Copiá la **URL de la aplicación web** (termina en `/exec`).
8. Pegala en `script.js`:

```js
const FORM_ENDPOINT = "https://script.google.com/macros/s/XXXX/exec";
```

> Nota: si después editás el código del script, tenés que crear una **nueva
> implementación** (o administrar → editar → nueva versión) para que el cambio
> tome efecto en la URL.

### Opción B — Formspree (más rápido, tope de 50 envíos/mes gratis)

1. Cuenta en [formspree.io](https://formspree.io) → **New form**.
2. Copiá la URL del form (`https://formspree.io/f/XXXX`).
3. Pegala en `script.js` como `FORM_ENDPOINT`.

El script detecta solo qué tipo de endpoint es — no hay que tocar nada más.

---

## 2. Subir a GitHub

```bash
cd build101
git init
git add .
git commit -m "build 101 landing"
gh repo create build101 --public --source=. --push
```

(o creá el repo vacío en github.com y seguí las instrucciones de `git remote add`.)

---

## 3. Deploy en Vercel

1. Entrá a [vercel.com](https://vercel.com) con tu cuenta de GitHub.
2. **Add New → Project** → importá el repo `build101`.
3. Framework preset: **Other**. No hay build step — deploy directo.
4. Listo: queda en `build101.vercel.app` (o similar). Cada `git push` republica solo.

Dominio propio después: Project → Settings → Domains.

---

## Contenido pendiente

Buscá estos placeholders en `index.html` y reemplazalos:

| placeholder | qué va |
|---|---|
| `[fecha]` | fecha del evento |
| `[venue]` | lugar en montevideo |
| `[cupos]` | cantidad de cupos |
| `[deadline]` | cierre de inscripciones |
| `[premios]` | premio del demo day |
| `[contacto]` | email o instagram (aparece 2 veces en el footer: href y texto) |

La agenda de la sección 02 es aproximada — ajustala a tu cronograma real.

## Cerrar inscripciones

Cuando se llenen los cupos: en `index.html` reemplazá el `<form>` por un texto
tipo `cupos completos. batch 002 pronto.` — un commit, un push, listo.
