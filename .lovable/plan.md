# Remitos: Desde/Hasta en Excel de cantera, mover Frezado a Materiales y filtros homogéneos

## 1. Excel de cantera con Desde y Hasta
- "Excel cantera" (lo filtrado) y "Excel histórico" (todo) suman dos columnas, **Desde** y **Hasta**, ubicadas después de N° Remito.
- Desde: "101 - Cantera San Vicente". Hasta: la obra destino, o el texto de destino en los remitos viejos.
- El resto de las columnas queda igual.

## 2. Pasar los remitos de Frezado a Remitos de materiales
Hoy hay 12 remitos de **Frezado** en Cantera (del 05/06/2026 al 16/06/2026, 826 m³, todos con camión propio y con importe $0). Cada uno tiene su viaje de camionero vinculado.
- Se crea cada uno en Remitos de materiales como movimiento desde la cantera hacia su obra destino, con un renglón de Frezado y la misma cantidad, transporte propio, camión, chofer, cantidad de viajes, sector, observaciones y foto.
- El viaje del camionero se conserva y se vuelve a vincular al remito de materiales, así no se duplica ni se pierde.
- Se recuperan del respaldo los datos originales que haga falta y se borran de Cantera.
- Antes y después se controla: 12 remitos, 826 m³, 12 viajes y ningún Frezado en Cantera.
- Queda guardada como regla que Frezado va a Remitos de materiales.

## 3. Mismos filtros y botones en todas las pestañas
Hoy cada pestaña (Viajes, Materiales, Máquinas, Cantera) arma su barra a su manera. Todas pasan a usar el mismo orden:

```text
[Buscar] [Desde] [Hasta] [Cliente▾] [Obra▾] [Material/Máquina▾] [Transporte▾] ... [Limpiar filtros]
[Estado liquidación] [Alertas] [Facturado]                   [Excel] [Excel histórico] [+ Nuevo remito]
```
- Los filtros de lista permiten elegir varias opciones, con buscador y el mismo aspecto en todas.
- Cada pestaña muestra solo los filtros que tienen sentido para sus datos (por ejemplo, Máquina y Unidad en Máquinas, Proveedor en Materiales).
- Los botones de Excel se llaman igual en todas: "Excel" (lo filtrado) y "Excel histórico" (todo) donde exista.
- Las tarjetas de resumen, donde ya están, quedan en el mismo lugar.
- No cambia qué filtra cada filtro ni cómo se guardan los remitos.

## Detalles técnicos
- `CanteraRemitosPanel.tsx`: agregar `Desde`/`Hasta` al objeto `d` usado en ambas exportaciones.
- Migración de datos: para los 12 de Frezado insertar `remitos_materiales` y `remito_material_items`, actualizar en `remitos` `remito_material_id` y dejar `remito_cantera_id` en null, borrar de `remitos_cantera`. Todo en una transacción.
- Nuevo componente compartido `RemitosFilterBar` (fechas, búsqueda, multiselect con Popover y Limpiar), usado en `Remitos.tsx`, `MaterialesRemitosPanel.tsx`, `MaquinasRemitosPanel.tsx` y `CanteraRemitosPanel.tsx`; `RemitosControlBar` sigue para estado, alertas y facturado. Los filtros siguen en la URL con las claves actuales.
- Regla nueva en AGENTS.md sobre la barra compartida.
