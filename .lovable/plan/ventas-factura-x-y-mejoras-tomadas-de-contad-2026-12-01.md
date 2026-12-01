# Ventas: Factura X y mejoras tomadas de CONTAD

Mantener el formulario de comprobantes de venta actual (cliente buscable, renglones con cuenta/obra/máquina, asiento automático) y sumar solo lo que CONTAD tiene y hoy falta, de forma más simple.

## 1. Factura X (sin CAE)
- Nuevos tipos de venta: **Factura X** y **Nota de Crédito X**, para comprobantes internos que no llevan CAE.
- Sin discriminación de IVA: los renglones se cargan a importe final (IVA 0), sin percepciones.
- No figuran en el **Libro IVA Ventas** ni en reportes fiscales; sí en cuenta corriente del cliente, cobranzas y rentabilidad por obra.
- Generan asiento como cualquier venta (Deudores por Ventas contra la cuenta del renglón), sin línea de IVA Débito Fiscal.
- Numeración propia por punto de venta, igual que en CONTAD.
- En la lista de comprobantes se distinguen con una etiqueta "X · sin CAE" y un filtro por letra.

## 2. Mejoras al formulario (del modelo CONTAD)
- **Condición de venta**: Contado / Plazo con días; calcula sola la fecha de vencimiento.
- **CAE y vencimiento de CAE**: campos opcionales para cargar a mano el CAE de facturas A/B/C (no emitimos con AFIP todavía); ocultos para Factura X.
- **O.C. del cliente / Presupuesto N°**: campo de texto opcional de referencia.
- **Resumen de cuentas al pie**: junto a los totales, mostrar qué cuentas va a usar el asiento (Ventas, IVA Débito, Percepción IIBB, Deudores por Ventas), en solo lectura, como en CONTAD.

## 3. Asociar remitos a la factura
- Botón **Asociar remitos** en la factura de venta: muestra los remitos del cliente (viajes, materiales y máquinas) aún no facturados, filtrables por fecha y obra.
- Al elegirlos se agregan renglones con descripción, cantidad y precio del remito (agrupables por material/máquina); se pueden ajustar antes de guardar.
- Un remito queda **facturado** con número de factura visible en Remitos; no puede asociarse a otra factura. Si la factura se anula o se quita el renglón, el remito vuelve a pendiente.
- En Remitos se agrega filtro "Facturado / Sin facturar". No cambia el estado "liquidado" existente.

## Qué no se trae de CONTAD (no se usa o no aporta)
- Zona, Gira, Vendedor, Lista de precios, Sucursal, Pedido N°, Recargos y descuentos globales en 3 casillas, Rubro/Grupo por renglón, botón de impresora.
- Se conserva lo que ya tenemos mejor: cliente buscable, cuenta y obra/máquina por renglón, asiento automático.

## Fuera de alcance
- Emisión electrónica con AFIP (obtener CAE automáticamente).
- Impresión de factura en PDF.

## Detalles técnicos
- Migración: agregar valores `FA_X`, `NC_X` al enum `contab_cbte_tipo`; columnas nullable en `contab_comprobantes`: `cae text`, `cae_vto date`, `condicion_venta text check in ('contado','plazo')`, `plazo_dias int`, `referencia_cliente text`. Check: si tipo X → `cae` nulo e importes de IVA/percepciones en 0.
- `contab_cbte_lineas_esperadas` / `contab_generar_asiento_cbte`: tratar `FA_X`/`NC_X` como FA/NC sin IVA (NC_X invierte signos).
- Libro IVA Ventas y reportes fiscales: excluir tipos `*_X`.
- `ComprobanteDialog.tsx`: TIPOS_VENTA + X, ocultar IVA/percepciones/CAE para X, nuevos campos de cabecera, bloque de cuentas al pie; sanitizar vacíos a null.
- Remitos: tabla `contab_cbte_remitos` (comprobante_id, item_id, tipo viaje|material|maquina, remito_id, unique por remito activo) con GRANT + RLS vía `contab_puede`; se guarda dentro de la función transaccional de guardado; vista de remitos pendientes por cliente.
- Tests: asiento de FA_X sin IVA, NC_X invertida, exclusión del Libro IVA, vencimiento por plazo.
- Guardar en memoria la regla "Factura X = sin CAE, fuera del Libro IVA".
