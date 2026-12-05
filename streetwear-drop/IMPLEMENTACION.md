# VOID / UNIT · Esquema y plan de integración

## Esquema

```js
// catalog.js — cada elemento de VOID_CATALOG
{
  id, name, collection, price, stock, sizes, defaultColor,
  colors, es, en, desc,
  textile: { gsm, fibre, yarn, texture, hand },
  cut, construction, fit: { chestMax, note },
  process: [{ title, description, asset }],
  drape, wear, assets
}

// photo-assets.js — VOID_SCENE.backdrop y VOID_PHOTOS[id]
{
  referenceColor, fronts, imagenRecortada: { src, src2x, width, height },
  imagenSola, imagenDetalleTela, collar, cuff, imagenEnHumano, onModelFit
}
```

Los campos descriptivos tienen versiones en español e inglés. El valor `null` identifica especificaciones pendientes. Las referencias de estilismo están vinculadas a un color de muestra por prenda. Las etiquetas de comparación indican ese color. La portada sirve tamaños de la calle con picture y srcset. Las prendas recortadas usan WebP con transparencia y variantes 1x y 2x. Los acercamientos de la prenda salen de la misma imagen frontal.

`activePiece` vive en `app.js` y contiene el ID del catálogo. Cambiarlo actualiza la ficha, el selector, la guía, el proceso y la comparación. Las tallas que propone la guía usan el stock del color seleccionado y actualizan la variante que se añade a la bolsa. El catálogo muestra XS, S, M, L y XL para las dos sudaderas. XS ocupa un índice nuevo en las variantes guardadas para que las bolsas y pedidos anteriores conserven sus tallas. El inventario anterior conserva sus unidades. La gestión de demostración permite asignar stock a XS. La chaqueta conserva su ID y enlace directo.

## Cambios por archivo

| Archivo | Cambio |
|---|---|
| `catalog.js` | Reúne composición, ajuste, especificaciones y etapas por prenda. |
| `photo-assets.js` y `photos/` | Vinculan frente, detalles y los dos encuadres de estilismo de cada referencia. |
| `index.html` y `en/index.html` | Definen la colección, la ficha, los capítulos y la comparación. |
| `atelier.css` | Sincroniza el tirador con los paneles y define la escena de calle, el anillo y el movimiento reducido. |
| `app.js` | Conecta carrusel, ficha, tallas, inventario y bolsa. |
| `carousel.js` | Gestiona el bucle con arrastre e inercia, rueda horizontal y flechas del teclado. La rueda vertical funciona con el carrusel enfocado por teclado o con Shift. |
| `style.css` | Proporciona los estilos comunes que usan la tienda y la gestión. |

## Prueba local

Sirve el repositorio completo desde su raíz para que las fuentes y el aviso de cookies se resuelvan con las rutas públicas. Ejecuta `python -m http.server 8000` y abre `http://localhost:8000/streetwear-drop/`. La versión en inglés está en `/streetwear-drop/en/`.

El lookbook incluye referencias visuales generadas. Para incorporar fotos reales, registra las dos vistas de la misma prenda y variante en `photo-assets.js` y ajusta la leyenda de estilismo. La composición y los tratamientos deben salir de la ficha de producción o de la muestra.
