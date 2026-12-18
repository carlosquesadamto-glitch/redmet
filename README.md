# REDMET · Portal en GitHub Pages

Este portal reemplaza la página de Google Sites (`sites.google.com/view/orotex-redmet`).
Las aplicaciones (Fichas, Gestión, Inventarios, Laboratorio, Planilla, Solicitudes) **siguen en Google
Apps Script y Google Sheets, sin cambios**. Esta página solo las muestra en pantalla completa y con
un menú que se adapta a cada usuario.

## Qué incluye

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página del portal |
| `styles.css` | Colores y diseño |
| `app.js` | Menú, pestañas y sesión (no guarda claves ni tokens) |
| `config.js` | **Direcciones de cada app, textos y descripciones** (lo único que normalmente se edita) |
| `manifest.webmanifest`, `sw.js`, `img/icon-*.png` | Permiten instalar REDMET como app en el celular |
| `img/apps/` | Fotos opcionales para las tarjetas de inicio (ver `LEEME.txt`) |
| `404.html`, `.nojekyll` | Archivos técnicos de GitHub Pages |

## Cómo funciona el menú por usuario

1. Al abrir el portal se carga en segundo plano la pestaña **Ingresar** (la misma de siempre).
2. Cuando la persona inicia sesión, la pestaña Ingresar le avisa al portal **su nombre y las secciones
   a las que tiene acceso** (columnas de la hoja *Usuarios Portal*). El token de sesión no sale de Google.
3. El portal muestra solo esas pestañas. Sin sesión se ven **Inicio, Solicitudes e Ingresar**.
4. Al cerrar sesión o cambiar de persona, las apps se recargan solas.

Los permisos reales los sigue validando cada app en Google: el menú solo oculta lo que no corresponde.

## Publicar (≈10 minutos)

1. Cree una cuenta gratis en <https://github.com> (si no tiene).
2. Botón **New repository** → nombre, por ejemplo `redmet` → marque **Public** → **Create repository**.
3. En el repositorio nuevo: **Add file → Upload files** → arrastre **todo el contenido** de esta carpeta
   (incluida la carpeta `img`) → **Commit changes**.
   > El archivo `.nojekyll` empieza con punto y algunos computadores lo ocultan; si no aparece, no pasa nada.
4. **Settings → Pages** → en *Source* elija **Deploy from a branch** → Branch **main** y carpeta **/ (root)** → **Save**.
5. Espere 1–2 minutos. La dirección será: `https://SU-USUARIO.github.io/redmet/`

## Probar antes de cambiar

Mantenga Google Sites funcionando mientras prueba:

- [ ] Abrir la dirección nueva en la computadora y en un celular.
- [ ] Pestaña **Ingresar** → iniciar sesión → el menú muestra solo sus secciones.
- [ ] Abrir cada sección (Gestión, Inventarios, Laboratorio, Planilla, Fichas, Solicitudes) y guardar un dato de prueba.
- [ ] Cerrar sesión → el menú vuelve a Inicio / Solicitudes / Ingresar.
- [ ] Probar con un usuario de Jefatura y con uno que solo tenga Planilla (p. ej. Fabio Arrieta).
- [ ] En el celular: menú del navegador → **Agregar a pantalla de inicio** / **Instalar app**.

Cuando todo funcione, comparta la dirección nueva. Google Sites puede quedarse como respaldo.

## Cambios frecuentes

- **Cambiar un texto o una descripción:** edite `config.js` en GitHub (ícono del lápiz) → *Commit changes*.
- **Nueva implementación de una app de Google:** cambie la `url` de esa app en `config.js`.
- **Poner fotos en las tarjetas:** suba las fotos a `img/apps/` con los nombres de `LEEME.txt`.
- **Dominio propio (opcional, p. ej. `redmet.orotex.com`):** *Settings → Pages → Custom domain*, y en el
  proveedor del dominio cree un registro **CNAME** que apunte a `SU-USUARIO.github.io`.

## Limitaciones conocidas

- Fuera de Google Sites, Google muestra en las apps la franja *"Un usuario de Google Apps Script creó esta
  aplicación"*. No se puede quitar.
- El código del portal es público (no contiene claves ni datos). Para un repositorio privado se necesita
  GitHub Pro o usar Cloudflare Pages (también gratis, con los mismos archivos).
