# Descargar facturas de Ventas en PDF

## Qué vas a ver
- En la lista de comprobantes de Ventas, un botón "PDF" en cada fila, y otro dentro del formulario de la factura ya guardada.
- El PDF sale con el estilo de la empresa (logo Calamina Sur, rojo y gris), en una hoja A4.

## Contenido del PDF
- Encabezado: datos de la empresa, letra grande del comprobante (A, B, C o X), tipo (Factura / Nota de crédito), punto de venta y número, fecha.
- Cliente: razón social, CUIT, condición de IVA y domicilio fiscal guardados en el comprobante.
- Condición de venta (Contado / A plazo) y vencimiento; referencia O.C./presupuesto si la hay.
- Remitos asociados (número y fecha), si tiene.
- Renglones: descripción, cantidad, unidad, precio unitario, subtotal.
- Totales: neto, IVA por alícuota, percepciones y total.
- Facturas A/B/C: CAE y vencimiento del CAE al pie, con el código QR de AFIP armado con esos datos.
- Factura X / NC X: sin IVA, sin percepciones, sin CAE ni QR, con la leyenda "Documento no válido como factura".
- Comprobantes anulados: marca de agua "ANULADO".
- Nombre de archivo: `FA_A_0002-00001234_Cliente.pdf`.

## Detalles técnicos
- Nuevo `src/utils/generateFacturaVentaPDF.ts` con jsPDF + autoTable, reutilizando logo y colores de `generateReciboPDF.ts`; fechas con `formatDate()`.
- Datos leídos del comprobante, sus ítems y `contab_cbte_remitos`; se usa el snapshot fiscal del comprobante, no el maestro actual.
- QR AFIP: JSON base64 en `https://www.afip.gob.ar/fe/qr/?p=...` (requiere CAE); se agrega la librería `qrcode`.
- Helper puro para armar el payload del QR y el nombre de archivo, con tests.
- Sin cambios en la base de datos.
