# Plan: precios a 290 €/mes, eliminar dos páginas y quitar cifras inventadas

No se tocan títulos, H1, diseño ni ningún otro texto fuera de lo indicado aquí.

## 1) Meta descriptions con precio antiguo

`/como-salir-primero-en-google` no tiene página propia: su meta description sale de `src/data/services.ts`, así que el cambio va ahí.

**src/data/services.ts** (2 apariciones)
- `ficha-google-mi-negocio` → "Optimiza tu ficha de Google Mi Negocio para atraer más clientes. Configuración profesional de tu Google Business Profile. Desde 290 €/mes."
- `como-salir-primero-en-google` → "Descubre cómo hacer que tu negocio local aparezca primero en Google. Sistema de posicionamiento orgánico sin publicidad. Desde 290 €/mes."

**src/data/sectors.ts**
- `seo-para-fontaneros` → "¿Eres fontanero y quieres más llamadas? Te ponemos en Google Maps y en los primeros resultados de tu ciudad. Sin agencias. Desde 290 €/mes."
- `seo-para-entrenadores` → "Llena tu agenda como entrenador personal sin depender del boca a boca. Ficha de Google, web y posicionamiento local. Desde 290 €/mes."

## 2) Home (src/pages/Home.tsx)

- Línea 352, subtítulo del banner → "Ficha, web, reseñas y reporte mensual desde 290 €/mes."
- Línea 127, título de la tarjeta → "Precio claro desde 290 €/mes". El subtítulo "Sin tramos ocultos ni sorpresas en la factura." queda igual.

## 3) Eliminar /como-ve-google-mi-web

**Borrar**
- `src/pages/ComoVeGoogleMiWeb.tsx`
- `src/assets/casos/pagespeed-viviane.webp`
- `src/assets/casos/pagespeed-tei.webp` (solo lo usa esa página)

**Propuesta, a confirmar:** borrar también las imágenes "viviane" que hoy no usa ninguna página, para que no quede ninguna referencia a ese nombre: `gbp-viviane.png`, `gsc-viviane.webp`, `logo-viviane.png`, `wa-viviane.png`, `wa-viviane-social.png`, `wa-viviane-social.webp`. Si prefieres conservarlas, la búsqueda de "viviane" seguirá encontrando esos nombres de archivo.

**src/routes/_main.como-ve-google-mi-web.tsx**: no se borra, se convierte en redirección 301 a "/", igual que `/como-funciona` (el mecanismo de rutas necesita que el archivo exista).

**public/_redirects**: añadir la línea `/como-ve-google-mi-web  /  301` en el bloque "removed pages", junto a las otras tres.

**src/components/Footer.tsx**: quitar la línea "Analiza tu web" y la línea en blanco que hay debajo. La columna "Empresa" queda con Inicio y Contacto, sin hueco.

**public/sitemap.xml**: quitar el bloque de `https://slocal.es/como-ve-google-mi-web`.

**src/data/posts.ts** (2 enlaces; la frase termina en el enlace, no hay texto después)
- Línea 115, antes: "Analiza gratis cómo aparece tu clínica en Google →" con destino /como-ve-google-mi-web
- Línea 441, antes: "Analiza gratis cómo aparece tu negocio en Google →" con destino /como-ve-google-mi-web
- Los dos quedan igual: enlace a `/contacto` con el texto "Pide gratis la auditoría de tu ficha y tu web →" (conservo la flecha final del estilo actual; dime si la quito).

## 4) Eliminar /posicionamiento-local

**Borrar**: `src/pages/PosicionamientoLocal.tsx` (su meta description también llevaba "Desde €150/mes + setup").

**src/routes/_main.posicionamiento-local.tsx**: se convierte en redirección 301 a "/".

**public/_redirects**: añadir `/posicionamiento-local  /  301`.

**public/llms.txt**: quitar la línea "[Posicionamiento local en Google](https://slocal.es/posicionamiento-local)" de "Páginas principales".

**ServicePage, qué es y qué propongo**
- Es la plantilla de las guías de servicio definidas en `src/data/services.ts`.
- Hoy solo la usa una URL: `/como-salir-primero-en-google`. La otra entrada de datos, `ficha-google-mi-negocio`, tiene su propia página y no pasa por esta plantilla.
- Su miga actual es Inicio → Posicionamiento Local → Cómo salir primero en Google, visible y en el JSON-LD.
- Propuesta: dejarla en dos niveles, Inicio → título de la guía, tanto en la miga visible como en el BreadcrumbList (posición 1 Inicio, posición 2 la guía). Es lo más limpio porque el nivel intermedio deja de existir. No lo aplico sin tu visto bueno.

**Otras referencias encontradas**
- Menú: ninguna.
- Footer: ninguna.
- Sitemap: no figura.
- Enlaces internos: solo los dos de ServicePage (miga visible y JSON-LD).
- Herramientas MCP (`src/lib/mcp`): ninguna referencia directa a la URL. `list-pages` y `get-service` leen `services.ts` y seguirán listando las dos guías, ya con el precio nuevo.

## 5) Sitemap (public/sitemap.xml)

Añadir, con el formato del resto:
- `https://slocal.es/como-salir-primero-en-google` en "PÁGINAS ESTÁTICAS", changefreq monthly, priority 0.5.
- `https://slocal.es/casos-de-exito/fontaneros-24-horas-valencia` tras `despacho-extranjeria-valencia`, changefreq monthly, priority 0.6 (igual que los otros casos).

## 6) Cifras de ejemplo inventadas

**src/pages/SectorPage.tsx** (clínicas, entrenadores, pintores, yoga)
- Quitar las dos cajas con `analyticsLine1` y `analyticsLine2` y el texto "4.9 (47 reseñas)".
- Al quitarlas, la tarjeta "Panel de resultados" se queda con el rótulo y un gráfico de barras sin datos ni leyenda: queda raro. **Propuesta, a confirmar:** quitar esa tarjeta entera y dejar solo la tarjeta de "Google Business Profile", centrada con un ancho máximo, bajo el mismo H2 "Así se ve cuando el sistema está funcionando".
- En la tarjeta de Google Business Profile, la fila de estrellas se queda solo con "★★★★★", sin nota ni número de reseñas. Alternativa si prefieres: quitar la fila de estrellas completa.

**src/data/sectors.ts**
- Eliminar tres FAQs completas:
  - clínicas: "¿Cómo afecta al número de citas?"
  - entrenadores: "¿Cuántos clientes nuevos puedo esperar de Google?"
  - reformas: "¿Cuántos presupuestos extra puedo esperar?"
- El JSON-LD FAQPage de `SectorPage` se genera del mismo listado que las preguntas visibles, así que desaparecen de los dos sitios a la vez.
- La página `/seo-para-reformas` usa otra plantilla y no muestra esa FAQ; la de reformas solo sale hoy por la herramienta MCP `get-sector-page`, y también desaparece de ahí.
- Quitar `analyticsLine1` y `analyticsLine2` de la interfaz y de los 7 sectores: tras el cambio no los usa nada.

## Verificación

- La compilación pasa.
- `/como-ve-google-mi-web` y `/posicionamiento-local` responden 301 a "/".
- Footer revisado a 1280 y 375 px, sin huecos.
- Búsqueda en el código sin resultados de "como-ve-google-mi-web", "posicionamiento-local", "viviane", "€150" ni "precio fijo", salvo los archivos de redirección y `public/_redirects`.
- Clínicas, entrenadores, pintores y yoga: un solo H1 y las mismas preguntas en la página y en el FAQPage.

## Detalles técnicos

- Redirecciones: `beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }) }`, copia de `_main.como-funciona.tsx`. `routeTree.gen.ts` se regenera solo.
- `package.json` no se toca; las tres librerías de TanStack siguen en 1.170.18 / 1.168.32 / 1.168.23.
- Memoria del proyecto: actualizar la nota de precios con "SEO local desde 290 €/mes" y retirar la nota de la herramienta de análisis PageSpeed, que describe la página eliminada.

## Archivos

Modificados: `src/data/services.ts`, `src/data/sectors.ts`, `src/pages/Home.tsx`, `src/pages/SectorPage.tsx`, `src/pages/ServicePage.tsx` (solo si apruebas la miga), `src/components/Footer.tsx`, `src/data/posts.ts`, `src/routes/_main.como-ve-google-mi-web.tsx`, `src/routes/_main.posicionamiento-local.tsx`, `public/_redirects`, `public/sitemap.xml`, `public/llms.txt`.

Borrados: `src/pages/ComoVeGoogleMiWeb.tsx`, `src/pages/PosicionamientoLocal.tsx`, `src/assets/casos/pagespeed-viviane.webp`, `src/assets/casos/pagespeed-tei.webp`, y las seis imágenes "viviane" sin uso si lo confirmas.
