# Liquidación por Cliente: elegir si exportar el Excel y si marcar como liquidados

## Qué propongo

Hoy la ventana tiene dos botones sueltos al final («Exportar Excel» y «Marcar N remitos como liquidados»), y es fácil apretar el segundo sin querer. Lo mejor es reemplazarlos por una sola sección al pie, visible cuando hay clientes elegidos:

```text
¿Qué querés hacer con esta liquidación?
[x] Exportar Excel
[ ] Marcar los remitos como liquidados
    (dejan de aparecer en las próximas liquidaciones)

                                   [ Exportar Excel ]
```

- «Exportar Excel» viene tildado y «Marcar como liquidados» viene siempre destildado, así nunca se liquida sin elegirlo a propósito.
- Hay un único botón, y su texto dice exactamente lo que va a pasar:
  - solo Excel: «Exportar Excel»
  - solo liquidar: «Marcar 222 remitos como liquidados»
  - ambos: «Exportar Excel y marcar 222 remitos como liquidados»
  - ninguno tildado: botón deshabilitado.
- Si se eligió liquidar, antes aparece la confirmación con cantidad de remitos, clientes, período e importe (la que ya existe).
- Con ambos tildados, primero se descarga el Excel y recién después se marcan los remitos; si el Excel falla, no se marca nada.
- Al terminar, la opción de liquidar vuelve a quedar destildada.
- «Desmarcar liquidados» (solo administradores, cuando la selección incluye remitos ya liquidados) queda como un enlace discreto aparte, sin cambios en su funcionamiento.

No se modifica el contenido del Excel, ni los cálculos, ni ningún dato.

## Detalles técnicos

- `src/components/remitos/LiquidacionClienteDialog.tsx`: dos estados `quiereExcel` (true) y `quiereLiquidar` (false); `exportarExcel` devuelve si terminó bien; nueva función `ejecutar` que confirma, exporta y luego llama a `marcarLiquidados(true)` sin repetir la confirmación; se quitan los dos botones actuales.
- Helper puro para el texto del botón (según opciones y cantidad) en `src/lib/remitosControl.ts`, con prueba de las cuatro combinaciones.
- Verificación en navegador: con solo Excel se descarga el archivo y no cambia ningún remito; con liquidar tildado se comprueba el texto del botón y la confirmación, cancelándola para no marcar nada.
