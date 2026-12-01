# Guía de uso · Prueba Grokk

Estudio de interiores de demostración. El recorrido, el consultor y el panel funcionan en el navegador, sin servidor.

## Recorrido 3D

1. Abre la portada. El salón aparece vacío, en hormigón, con la luz de la ventana sobre el suelo.
2. Baja con el scroll. Cada bloque de la izquierda incorpora una pieza: tarima, alfombra, sofá, mesa, aparador, lámpara, obra y olivo.
3. Usa los botones Sala, Materia, Método y Obras para saltar de escena.
4. En Materia elige Día, Atardecer o Noche, y un material para acercar la cámara. La ficha queda debajo.
5. En Método, los cuatro pasos cambian el modelo: alambre con cotas, muestrario, render y entrega.
6. En Obras elige un espacio y arrástralo, o usa Izquierda y Derecha. Abajo está el formulario de consultoría.

## Consultor

1. Entra en Consultor.
2. Arrastra una foto o elige Sala norte, Dormitorio este o Estar sur.
3. Indica estancia, estilo, metros y alcance.
4. Calcula. Verás paleta, distribución y presupuesto. Puedes imprimir o descargar el texto.
5. La foto se analiza en tu navegador y no se envía.

## Panel del estudio

1. Entra en Estudio.
2. Administrador: `jorman@pruebagrokk.studio` / `Estudio2026`.
3. Gestor de obra: `obra@pruebagrokk.studio` / `Obra2026`.
4. Cinco claves mal seguidas bloquean el acceso un minuto.
5. El administrador crea proyectos, edita partidas y programa el reporte semanal.
6. El gestor cambia fase, avance y estado de hitos. No crea proyectos ni toca importes.
7. En Reportes, revisa la vista previa, copia el texto o imprímelo. El interruptor solo guarda la programación en este navegador. No se envía correo.

## Cookies

Aceptar todas, Rechazar todas o Elegir por categoría. La decisión queda en `localStorage`. Puedes cambiarla desde el pie, en Cookies.

## Teclado y movimiento

El foco es visible. En los formularios las etiquetas están siempre a la vista. Si el sistema pide menos movimiento, el modelo cambia de escena sin recorrido de cámara.

## Arranque local

```bash
npm install
npm run dev
```

La aplicación queda en http://127.0.0.1:4721. Para la versión compilada: `npm run build` y `npm run preview`.
