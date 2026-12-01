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
- Se omiten por ahora Zona/Gira/Vendedor, Lista de precios y Recargos/Descuentos globales (no se usan en el flujo actual).

## Fuera de alcance
- Emisión electrónica con AFIP (obtener CAE automáticamente).
- Asociar remitos a la factura (se puede planear aparte).
- Impresión de factura en PDF.

## Detalles técnicos
- Migración: agregar valores `FA_X`, `NC_X` al enum `contab_cbte_tipo`; columnas nullable en `contab_comprobantes`: `cae text`, `cae_vto date`, `condicion_venta text check in ('contado','plazo')`, `plazo_dias int`, `referencia_cliente text`. Check: si tipo X → `cae` nulo e importes de IVA/percepciones en 0.
- `contab_cbte_lineas_esperadas` / `contab_generar_asiento_cbte`: tratar `FA_X`/`NC_X` como FA/NC sin IVA (NC_X invierte signos).
- Libro IVA Ventas y reportes fiscales: excluir tipos `*_X`.
- `ComprobanteDialog.tsx`: TIPOS_VENTA + X, ocultar IVA/percepciones/CAE para X, nuevos campos de cabecera, bloque de cuentas al pie; sanitizar vacíos a null.
- Tests: asiento de FA_X sin IVA, NC_X invertida, exclusión del Libro IVA, vencimiento por plazo.
- Guardar en memoria la regla "Factura X = sin CAE, fuera del Libro IVA".
