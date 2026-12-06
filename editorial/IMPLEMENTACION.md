# Rediseño JB Studio 2.0

## Auditoría de partida

La rama parte de `1015f7e` de `jormanj2b/jormanj2b.github.io`. Ese commit se conserva bajo la rama local `respaldo/jb-studio-antes-del-rediseño`. GitHub Pages sirve `main` desde la raíz y el dominio sigue definido en el archivo CNAME.

Se comprobó por HTTPS el sitemap previo, las nueve demos, sus versiones disponibles y las rutas de políticas y muestras. Las 41 URLs consultadas respondieron con HTTP 200. Cinco demos tienen repositorios separados bajo `jormanj2b` (`demo-barberia`, `demo-cafe`, `demo-tienda`, `demo-asesoria` y `demo-gimnasio`). Atelier Trazo, Hearth & Crumb, VOID / UNIT y Reborde están en el repositorio del portafolio. El manifiesto registra el título y la respuesta de cada variante capturada. Atelier Trazo y Reborde figuran con su demo en español también en el archivo en inglés.

La portada anterior monolítica incluía un catálogo de precios duplicado, navegación por secciones, un configurador, un formulario Formspree y reCAPTCHA. La portada inglesa dependía de la traducción por JavaScript. El script de coherencia de precios previo fallaba al buscar un catálogo JSON-LD que la portada ya no generaba. Los archivos de consentimiento y las políticas documentaban GTM, GA4, GoatCounter y Microsoft Clarity. El repositorio mantiene el sitemap, robots.txt e IndexNow. El panel de Search Console y los paneles de proveedores requieren acceso de propietario para comprobar su configuración.

## Decisiones de implementación

- Ocho páginas comerciales por idioma se renderizan como HTML estático. El contenido principal, las fichas, las opciones y las descripciones tienen una fuente revisable. Las fichas y el índice funcionan con JavaScript deshabilitado.
- La perspectiva CSS y los trazados SVG dan profundidad a capturas reales. Esto permite servir la escena con el stack estático existente, sin coste de WebGL ni dependencias en producción. La galería tiene una vista espacial y un índice accesible. El índice es la vista inicial con movimiento reducido y en el archivo.
- «Diseño en acción» es el catálogo principal. Las tarjetas de la portada y las vistas Espacial e Índice abren el mismo visor en la sección de proyectos. El visor carga bajo demanda una sola demo publicada, con navegación entre proyectos, controles de ancho, recarga y acceso al original. El bot indica la carga de las capturas y la navegación inicial del visor. En agencias, la órbita se anima al entrar al área visible y admite pausa y movimiento reducido.
- El modelo comercial tiene cuatro servicios y tres planes web. WordPress se enlaza como especialización del desarrollo web. Las antiguas URLs de prospección y contenido llevan al índice de servicios con una redirección HTML apta para GitHub Pages. Se retiraron del sitemap comercial. Las demostraciones y los ejemplos archivados conservan sus rutas y archivos Git.
- En el configurador, la selección de tienda excluye un catálogo duplicado. La recomendación avanzada requiere tienda o escena avanzada. Un alcance web con catálogo, reservas, CMS, idiomas, integraciones o rediseño sugiere Profesional. El flujo de automatización, auditoría y mantenimiento omite los planes web.
- El formulario mantiene el proveedor y sitio CAPTCHA. Espera confirmación de Formspree, conserva el borrador en caso de error y solo registra una conversión tras entrega confirmada. GTM respeta el consentimiento previo. Se revisaron la política bilingüe, el enmascaramiento de formularios, la CSP, el sitemap, la indexación, las etiquetas alternativas y los metadatos sociales.
- Los precios históricos tenían alcances propios. La propuesta usa cotización por alcance hasta que se aprueben tarifas y condiciones. Garantía, horas de soporte y gastos de proveedor se detallan al cotizar.

## Recursos y licencias

| Recurso | Procedencia |
| --- | --- |
| Cormorant Garamond, Inter y JetBrains Mono | Archivos WOFF2 de Google Fonts con licencia SIL Open Font License. Copias de cada licencia en `editorial/fonts/`. |
| Monograma, favicon, logotipos horizontal/vertical y variante documental | SVG vectorial del rediseño con contornos de las familias OFL. |
| Relieve, mano y papel rasgado | Ilustraciones creadas para JB Studio con generación de imágenes, preparadas como WebP. |
| Textura, órbitas, cubo e iconos | SVG dibujados para el sitio. |
| Capturas de demos | 32 vistas de escritorio y móvil capturadas de las demos publicadas y optimizadas para la escena y la galería. El registro consta en `editorial/capture-manifest.json`. Las imágenes internas conservan la procedencia y licencias de cada proyecto. |
| Retrato de Jorman Bravo | Archivo existente del repositorio. |
| Imagen social ES/EN | Composición generada para la marca con sus tipografías y relieve. |

Las skills solicitadas (`design-taste`, `impeccable`, `ui-ux-pro-max`, `design-references`, `stop-slop`, `security-audit` y `web-security-audit`) no estaban instaladas. Se aplicaron revisiones de diseño, accesibilidad y seguridad de frontend con las capacidades disponibles.

## Validación y revisión

- `npm run build`, `npm run lint`, `npm test`, `npm audit` y la suite Chromium se ejecutaron en la rama.
- El navegador comprobó ES/EN a 320, 375, 390, 430, 768, 1024, 1440 y 1920 px, además de 844 × 390 en horizontal. Se probaron controles táctiles, teclado, foco, preferencia de movimiento reducido y el HTML sin JavaScript. También se revisó el favicon renderizado a 16, 24, 32 y 48 px.
- Se probaron el acceso desde la portada, las vistas Espacial e Índice, el archivo bilingüe de proyectos, el visor integrado, su interacción con una página de prueba, el ajuste de ancho, la recarga, el destino original, la limpieza del visor al cerrar, el indicador de carga con una imagen demorada, el bucle orbital y su pausa. Se probaron ambos modos del portafolio, los cambios de configuración, el historial local de la sesión, las reglas de exclusión, los idiomas y el consentimiento. Los ensayos de reCAPTCHA, entrega y revocación interceptaron las solicitudes. Los destinatarios reales no recibieron mensajes de prueba.
- Se abrieron las nueve demos publicadas en el visor. En Barro Lento se añadió una pieza de prueba a la bolsa y en Café Almendro se aplicó el filtro vegano. Barro Lento devolvió HTTP 404 para dos imágenes en sus rutas publicadas de taller y estilo de vida.
- Los estados principales se revisaron con axe y una inspección visual complementaria. Las pruebas automatizadas no acreditan conformidad global WCAG. La lectura manual con tecnologías de asistencia sigue pendiente.
- En Chromium con latencia de 90 ms, descarga de 1,58 Mb/s y CPU ×4, el LCP fue de 1,84 s en móvil y 1,83 s en escritorio. El CLS fue de 0,0060 y 0,0029 respectivamente. Son mediciones de laboratorio. La medición de INP y los datos de usuarios reales quedan pendientes.
- Las capturas y resultados del navegador se generan en `audit-output/`. En la vista previa de revisión incluyen la portada completa de escritorio y móvil, funcionalidades y resumen.

Antes de publicar, confirmar el número de WhatsApp, tarifas y condiciones definitivas, configuración de proveedores y Search Console. La vista previa está limitada al propietario del entorno y las integraciones de producción permanecen inactivas en ella.
