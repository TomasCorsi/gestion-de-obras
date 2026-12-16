# Completar el Excel de liquidación de clientes para remitos de cantera

## Alcance
Corregir el Excel de **Liquidación por Cliente** cuando se selecciona únicamente la sección **Cantera**. Hoy la hoja **Detalle Cantera** exporta solamente Fecha, N° Remito, Cliente, Obra, Material, Cantidad, Unidad, Precio Unitario e Importe, aunque los remitos ya tienen separados el material y el flete.

## Cambios
- Completar **Detalle Cantera** con las columnas: Fecha, N° Remito, Cliente, Desde, Hasta / Obra, Sector de obra, Material, Viajes, M³, Precio material por m³, Precio flete por m³, Precio total por m³, Importe material, Importe flete, Importe total, Transporte, Vehículo / Patente, Chofer, Forma de pago y Observaciones.
- Mantener la misma información y criterio de la exportación propia de Remitos cantera, incluyendo **Desde = Cantera San Vicente**, la patente de terceros cuando corresponda y el texto **Lo retira el cliente** cuando no hay transporte.
- Calcular cada importe con la regla existente: **Importe material = M³ × precio material**, **Importe flete = M³ × precio flete** e **Importe total = material + flete**.
- Agregar una fila de totales con las sumas de M³, viajes, importe material, importe flete e importe total; conservar formatos monetarios, filtros, encabezado fijo y anchos legibles.
- Mantener sin cambios las hojas y exportaciones de Viajes, Materiales y Máquinas, los totales de la liquidación, los filtros y el estado de los remitos. No modificar datos guardados.

## Detalles técnicos
- Extender la normalización de cantera en `src/lib/remitosOtros.ts` para exponer en `RenglonRemito.extra` los campos que actualmente no llegan al Excel: Desde, Hasta, patente de tercero, chofer y forma de pago, además de los importes ya disponibles.
- Incorporar la consulta de personal necesaria para mostrar el nombre del chofer, reutilizando los catálogos ya cargados para clientes, obras, materiales y vehículos.
- En `src/components/remitos/LiquidacionClienteDialog.tsx`, dar a **Detalle Cantera** sus propias columnas en lugar de reutilizar el encabezado genérico de Materiales y Máquinas.
- Extraer a un helper comprobable la construcción de las filas de detalle de cantera, reutilizando `importesCantera` y `nombreTransporteCantera` para no duplicar reglas.

## Verificación
- Agregar pruebas con un remito de camión propio, uno de tercero con patente y uno retirado por el cliente, comprobando encabezados, valores y totales.
- Verificar un caso con material y flete distintos de cero: el total exportado debe coincidir exactamente con la liquidación y con el remito.
- Ejecutar las pruebas del proyecto y revisar el control de errores.
- Descargar desde la aplicación una liquidación real filtrada solo por Cantera y abrir el Excel para comprobar columnas, importes y totales, sin marcar remitos como liquidados ni modificar registros.
