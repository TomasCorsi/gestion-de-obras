# Remitos cantera: tarjetas de resumen y orden por número

## 1. Tarjetas de resumen arriba de la tabla
Agregar en «Remitos cantera» las mismas cuatro tarjetas que tiene «Remitos de viajes», calculadas sobre los remitos filtrados:
- **Total Remitos**: cantidad de remitos.
- **Total Viajes**: suma de «Cant. Viajes».
- **Cantidad Total**: suma de cantidades (M3).
- **Precio Total**: suma de totales (material + flete).

Debajo queda la barra que ya existe (Remitos, Total del período, Sin precio, Sin obra, Liquidados), igual que en Viajes.

## 2. Orden de la tabla por número de remito
La tabla se ordenará por número de remito de mayor a menor (el último cargado arriba), comparando como número (ej. 1000 después de 999, no texto). Remitos sin número van al final, ordenados por fecha. El orden se mantiene al filtrar o buscar.

## Detalles técnicos
- Archivo: `src/components/remitos/CanteraRemitosPanel.tsx`.
- Tarjetas: reutilizar el markup `card-industrial` de `src/pages/Remitos.tsx` (íconos Receipt, Truck, Package, DollarSign) con totales derivados de `filas`.
- Orden: ordenar `todas` en el `useMemo` con `localeCompare(..., { numeric: true })` descendente sobre `numero_remito`, desempate por fecha desc. Sin cambios en la base.
