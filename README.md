# JB Studio 2.0

Portafolio bilingüe de Jorman Bravo. El sitio se sirve como HTML, CSS y JavaScript estáticos en GitHub Pages. Los servicios, proyectos y planes se definen en `editorial/catalog.mjs` y las páginas se regeneran con `scripts/build-editorial.mjs`.

## Ejecutar

```sh
npm run build
python3 -m http.server 3000 --bind 127.0.0.1
```

Abre `http://127.0.0.1:3000/` o `http://127.0.0.1:3000/en/`. El HTML generado va en el control de versiones y se puede servir sin Node.js.

## Verificar

```sh
npm ci
npm run lint
npm test
npx playwright install chromium
npm run test:browser
```

Ejecuta la suite con el servidor local activo. Genera capturas y un informe en `audit-output/`. Admite `JB_TEST_URL`, `JB_TEST_OUTPUT` y `JB_TEST_CHROMIUM` para cambiar la dirección, carpeta de resultados o binario de Chromium. GitHub Actions adjunta estos resultados en la auditoría del portafolio.

## Configuración comercial y operativa

- Los planes Esencial, Profesional y Avanzado se cotizan por alcance. El configurador aplica reglas deterministas y muestra los costes externos y recurrentes pertinentes.
- En `editorial/catalog.mjs`, configura `site.whatsapp` con el número internacional del estudio (solo dígitos) tras verificarlo. Regenera el sitio para añadir el enlace de contacto y las solicitudes prellenadas.
- El formulario usa el endpoint de Formspree y la clave pública reCAPTCHA existentes. En el dominio de producción se carga reCAPTCHA al pedir la verificación, después de confirmar la lectura de privacidad. En local y en la vista previa se puede recorrer el formulario y adjuntar el resumen.
- El estado del configurador vive en `sessionStorage` hasta cerrar la pestaña. Se guardan opciones de servicio y alcance. Los datos de contacto y el mensaje solo se leen del formulario al enviar.

El informe de auditoría, las decisiones y el inventario de licencias están en `editorial/IMPLEMENTACION.md`. Las rutas de las demos y el registro de las capturas están en `editorial/catalog.mjs` y `editorial/capture-manifest.json`.
