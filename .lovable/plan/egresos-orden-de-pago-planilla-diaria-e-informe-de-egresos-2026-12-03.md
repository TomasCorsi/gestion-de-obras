# Egresos: Orden de Pago, Planilla Diaria e Informe de Egresos

## Qué cambia para el usuario

El menú Egresos queda con las tres opciones que usan en CONTAD:
1. **Orden de Pago** (alta y listado de órdenes emitidas)
2. **Planilla Diaria de Egresos**
3. **Informe de Egresos**

"Pagos realizados" pasa a ser el listado dentro de Orden de Pago, para no repetir funciones.

## Orden de Pago: mejoras respecto de CONTAD

Hoy nuestro formulario permite un solo medio de pago y un solo comprobante. Se rearma en tres bloques, como CONTAD pero más simple:

1. **Encabezado**: fecha, proveedor (buscador por nombre o CUIT, muestra CUIT y domicilio), número de O.P. automático, tipo "Proveedor" o "Común" (pago sin proveedor, por ejemplo un gasto).
2. **Qué se paga (DEBE)**: en vez de tipear cuentas, aparecen las facturas pendientes del proveedor con su saldo. Se tildan y se puede pagar el total o una parte. En una O.P. común se elige la cuenta a mano. Muestra el total a cancelar.
3. **Con qué se paga (HABER)**: varios renglones, igual que en Cobranzas: efectivo, transferencia (banco), cheque propio (banco, número, vencimiento), e-cheq, y entrega de cheques de terceros elegidos de Valores en Cartera (que pasan a "entregado").
4. **Retenciones** (IIBB, Ganancias, IVA): importe manual por renglón, se restan del total y se calcula **Neto a pagar**. El sistema avisa si el total de valores no coincide con el neto.
5. **Observaciones** y botón **Descargar O.P. en PDF** (con detalle de facturas, valores y retenciones, para firma).

Se dejan afuera de CONTAD: "Copias a imprimir", "Usuario", códigos "Cta. Mad./Rubro/TC/LC" (los resuelve el sistema solo), y los botones de eliminar línea (cada renglón tiene su propia X).

Se genera un solo asiento por O.P.: proveedores al Debe; caja/banco/valores/retenciones al Haber. Las facturas pagadas quedan como pagadas o pagadas parcialmente.

## Planilla Diaria de Egresos

Elegís un día (o rango): lista de todas las O.P. y sus valores agrupados por medio (efectivo, cada banco, cheques propios, cheques de terceros entregados), con totales por medio y total general. Exporta Excel y PDF.

## Informe de Egresos

Filtros por período, proveedor, medio de pago y obra; tabla de O.P. con total, retenciones y neto; totales al pie y Excel.

## Fuera de esta etapa

Cheques Propios Diferidos, Preparar Pagos y Habilitación de Chequeras (se pueden sumar después). Cálculo automático de retenciones por alícuota: queda manual hasta confirmar con el contador si la empresa es agente de retención y qué escalas usa.

## Detalles técnicos

- Reusar el patrón de `contab_pago_valores` + función transaccional (como `contab_guardar_cobro_valores`) creando `contab_guardar_orden_pago(cabecera, aplicaciones, valores, retenciones)`.
- Nueva tabla `contab_pago_aplicaciones` (pago_id, comprobante_id, importe) para pagar varias facturas y pagos parciales; recalcula estado `pagado/parcial` del comprobante.
- Columnas nuevas en `contab_pagos`: `numero_op` (secuencia), `tipo_op` (proveedor/comun), `ret_iibb`, `ret_ganancias`, `ret_iva`. Renglones en `contab_pago_valores` con medio `cheque_propio` y referencia a cheque de terceros entregado.
- `contab_generar_asiento_pago` extendido para varios valores y retenciones (cuentas de retención a configurar; pendiente contador).
- Navegación: actualizar `contabNav.ts` (Egresos con 3 hijos, alias para "pagos realizados"), tests de navegación.
- PDF con jsPDF cargado bajo demanda, como facturas de venta.
- Tests: cálculo de neto, saldo de facturas aplicadas, no permitir aplicar más que el saldo.
