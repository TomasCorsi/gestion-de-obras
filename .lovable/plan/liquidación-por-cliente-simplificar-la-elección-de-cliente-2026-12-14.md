# Liquidación por Cliente: simplificar la elección de cliente

## Qué pasa hoy
- «Liquidar por: Cliente cantera» solo busca un dato viejo de los remitos de viajes. Deja afuera los remitos de la sección Cantera, Materiales y Máquinas.
- Por eso, al elegirlo aparece casi nada (por ejemplo, solo JUAN MONTALVO) aunque haya remitos de cantera del período.

## Cambio
- Quitar el selector «Liquidar por» y su aviso («Materiales y máquinas no tienen cliente cantera…»).
- Mostrar una sola lista de clientes con todos los clientes de los tipos de remito marcados (Viajes, Materiales, Máquinas, Cantera) en el rango de fechas.
- En viajes, un cliente aparece y se liquida si figura como cliente, cliente destino o cliente cantera, sin contar dos veces el mismo remito.
- Para liquidar solo cantera, se destildan los otros tipos con las casillas que ya existen.
- Los viajes vinculados a un remito de cantera (importe $0) siguen sin sumar un segundo cobro.
- El resto queda igual: fechas, «Incluir ya liquidados», resumen, PDF/Excel y marcar como liquidado.

## Detalles técnicos
- `src/components/remitos/LiquidacionClienteDialog.tsx`: eliminar `TipoCliente`/`tipoCliente`; `clientesUnicos` y `remitosCliente` unen `cliente`, `cliente_destino` y `cliente_cantera`; `otrosCliente` siempre filtra por los seleccionados; quitar ramas por tipo en el filtro por cliente (línea ~309) y en el título del PDF/Excel (~689).
- Agregar una prueba chica del criterio de coincidencia de cliente.
