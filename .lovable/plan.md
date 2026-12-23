# Liquidación por Cliente: período sin clientes porque ya está liquidado

## Qué pasa hoy

Revisé los remitos de cantera del 16/12/2026 al 31/12/2026: hay 222 y los 222 figuran como ya liquidados. La ventana oculta los remitos liquidados salvo que se tilde «Incluir remitos ya liquidados», por eso la lista de clientes queda vacía y solo muestra «No hay datos». El aviso existe (texto gris chico: «222 remitos del período ya están liquidados y no se incluyen»), pero no se entiende que esa es la causa.

Mientras tanto, tildando «Incluir remitos ya liquidados» aparecen los clientes de ese período.

## Qué voy a cambiar

1. Lista de clientes vacía con remitos liquidados en el período: en lugar de «No hay datos», mostrar un mensaje claro, por ejemplo «Los 222 remitos de este período ya están liquidados», con un botón «Mostrar remitos ya liquidados» que tilda la opción.
2. Lista vacía sin ningún remito en el período: mostrar «No hay remitos en estas fechas para los tipos elegidos».
3. El aviso de liquidados contará solo los tipos de remito tildados (hoy suma Viajes, Materiales, Máquinas y Cantera aunque estén destildados) y se verá más destacado.

No se modifica ningún remito ni su estado de liquidado, ni el Excel.

## Detalles técnicos

- `src/components/remitos/LiquidacionClienteDialog.tsx`: filtrar `excluidosLiquidados` por `secciones` (viajes solo si «Viajes» está tildado; `otrosAll` por `secciones.has(r.seccion)`), nuevo estado vacío con botón que hace `setIncluirLiquidados(true)`, aviso con estilo más visible.
- Extraer el conteo a un helper puro junto a `paraLiquidar` en `src/lib/remitosControl.ts` y cubrirlo con una prueba (solo cuenta los tipos tildados y el rango de fechas).
- Verificación en navegador: Cantera, 16/12/2026–31/12/2026, ver el mensaje nuevo, pulsar el botón y confirmar que aparecen los clientes, sin marcar ni desmarcar nada.

## Idea opcional

Si esos 222 remitos no debían estar liquidados, puedo revisar cuándo se marcaron y volverlos a pendientes; decime si es el caso.
