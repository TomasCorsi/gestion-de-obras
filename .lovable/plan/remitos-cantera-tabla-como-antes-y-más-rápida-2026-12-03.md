# Remitos cantera: tabla como antes y más rápida

## Qué cambia
- La tabla de "Remitos cantera" vuelve a verse como la de "Remitos de viajes": filas compactas, el mismo orden de columnas, el mismo ancho y los botones de editar, borrar y ver foto al final de cada fila.
- Columnas: Fecha, N° Remito, Desde (Cantera San Vicente), Hasta/Obra, Material, Sector, Transporte, Vehículo / Pat. tercero, Cli. Cantera, Viajes, M³, P. Material, P. Flete, P. Total, Observaciones y Acciones.
- Las filas sin precio o sin obra siguen marcadas en rojo. Los filtros, los totales y la exportación a Excel no cambian.

## Velocidad
- Hoy la pantalla dibuja los 4.363 remitos de una sola vez y eso la traba. Pasa a dibujar solo las filas que se ven (como "Remitos de viajes"), así el scroll y los filtros responden al instante.
- La búsqueda espera a que termines de escribir antes de filtrar.
- La primera carga trae solo las columnas que se usan, en tandas en paralelo. Al volver a la pantalla se muestran los datos que ya estaban cargados, sin esperar.

## Detalles técnicos
- Nuevo `CanteraRemitosGrid.tsx` con `@tanstack/react-virtual` (ROW_HEIGHT 34, overscan 12) y filas `memo`, siguiendo el mismo patrón que `RemitosSimpleGrid`.
- `CanteraRemitosPanel`: reemplazar `<Table>` por la grilla; `useDeferredValue` en la búsqueda; texto de búsqueda precalculado por fila en un `useMemo` aparte de los filtros.
- Query: `select` con las columnas necesarias, contar con `count: exact, head` y pedir las páginas de 1000 en paralelo; `staleTime` de 5 min.
- Índice en `remitos_cantera(fecha desc)`.
- Verificar con Playwright: se ve la tabla, el scroll muestra filas más abajo y el tiempo de carga mejora.
