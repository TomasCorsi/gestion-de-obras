# Liquidación por Cliente: remitos de cantera marcados como liquidados

## Qué encontré

- Del 16/12/2026 al 22/12/2026 hay 222 remitos de cantera (12 clientes, $19.920.000) y los 222 figuran como liquidados. Son los únicos remitos de cantera liquidados de todo el histórico.
- Se marcaron todos juntos hoy 23/12/2026 a las 12:28 (hora Argentina), desde el usuario Tomas Corsi. Esa marca solo la hace el botón «Marcar N remitos como liquidados» de la ventana de Liquidación por Cliente, después de su confirmación; ningún proceso automático la aplica.
- Como la ventana oculta los remitos liquidados, a los pocos minutos la lista de clientes quedó vacía con «No hay datos».

## Qué voy a hacer

1. Volver a pendientes esos 222 remitos de cantera (los marcados hoy a las 12:28 por ese usuario, del 16 al 22/12/2026). No cambia precios, cantidades ni ningún otro dato. Después confirmo que quedan 0 liquidados y que el total del período sigue en $19.920.000.
2. Lista de clientes vacía con remitos liquidados en el período: en lugar de «No hay datos», mostrar «Los N remitos de este período ya están liquidados» con un botón «Mostrar remitos ya liquidados».
3. Lista vacía sin remitos en el período: «No hay remitos en estas fechas para los tipos elegidos».
4. El aviso de liquidados cuenta solo los tipos de remito tildados y se ve más destacado.
5. Para que no se marque sin querer: el botón «Marcar como liquidados» queda separado de los botones de descarga, y su confirmación detalla cantidad de remitos, clientes, período e importe total antes de aceptar.

## Detalles técnicos

- Datos: `UPDATE remitos_cantera SET liquidado=false, liquidado_at=NULL, liquidado_by=NULL` acotado a `liquidado`, `liquidado_by = eac346b6-…`, `liquidado_at` entre 15:28 y 15:29 UTC del 23/12/2026 y `fecha` entre 16 y 22/12/2026; se verifica que afecta exactamente 222 filas.
- `src/components/remitos/LiquidacionClienteDialog.tsx`: `excluidosLiquidados` filtrado por `secciones`; nuevos estados vacíos con botón que hace `setIncluirLiquidados(true)`; separación visual y texto de confirmación de `marcarLiquidados`.
- Helper puro de conteo junto a `paraLiquidar` en `src/lib/remitosControl.ts`, con prueba (solo cuenta tipos tildados dentro del rango).
- Verificación en navegador: Cantera, 16/12/2026–31/12/2026, aparecen los clientes; no se marca ni desmarca nada desde la prueba.
