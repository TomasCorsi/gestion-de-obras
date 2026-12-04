# Remitos cantera: Excel histórico, filtros arriba y devolver traslados a Viajes

## 1. Descargar el histórico en Excel
- Nuevo botón «Excel histórico» que descarga **todos** los remitos de cantera (desde el primero hasta hoy), sin importar filtros.
- El botón actual «Excel cantera» sigue bajando solo lo filtrado.

## 2. Filtros arriba, como en Remitos de viajes
- Arriba de la tabla se muestra la misma barra que en viajes: buscador y una etiqueta por cada filtro activo (por ej. «Cliente: 2»), con una X para quitarlo, y «Limpiar filtros».
- Los filtros de columna (ícono en el encabezado) siguen funcionando igual.

## 3. Devolver traslados a Remitos de viajes
Hoy en Remitos cantera hay remitos que no son de material:
- Traslado: 8 remitos (09/03/2026 a 13/11/2026), todos con camión propio.
- Traslado interno: 1 remito (27/02/2026), camión propio.
- Movimiento interno: 2 remitos (junio 2026), camión propio — se mueven solo si lo confirmás.

Se mantienen en cantera: Tosca, Relleno, Suelo seleccionado, Tierra negra y Frezado.

Para cada remito que se mueve:
- Se restaura su viaje original en Remitos de viajes con precio, cantidad, cliente y obra que tenía antes de la migración (desde la copia guardada).
- Se borra de Remitos cantera; su viaje vinculado de importe 0 se reemplaza por el original, así no queda duplicado.
- Se verifica antes/después: cantidad de remitos e importe total por sección.

## Regla a recordar
Remitos cantera (Cantera San Vicente) solo lleva materiales: relleno, tosca, tierra, suelo, etc. Traslados y movimientos van a Remitos de viajes.

## Detalles técnicos
- Excel histórico: lectura paginada de `remitos_cantera` completa (lotes de 1.000), mismas columnas que el export actual.
- Filtros: `GridFilterToolbar` en `CanteraRemitosPanel.tsx` con los `columnFilters` ya en URL.
- Datos: restaurar desde `remitos_backup_cantera_2026_12` por id; `DELETE` de esos `remitos_cantera` (el cascade elimina el viaje de importe 0) y reinserción del original en `remitos`.
- Guardar la regla de materiales en memoria del proyecto.
