# Remitos cantera: mismo orden que la captura + patente del tercero

## Orden del formulario (igual a la captura)
- **Datos Generales:** Fecha, Remito Local.
- **Cliente Cantera:** Cliente, a lo ancho.
- **Logística:** Desde (Obra) «101 - Cantera San Vicente» (fijo), Hasta (Obra), Tipo Material / Sector de obra, Tipo Transporte.
- **Vehículo:** Maquinaria, Patente Tercero. El Chofer aparece en el tercer lugar solo con Calamina Sur.
- **Cantidades y Precios:**
  - Fila 1: Cant. Viajes, Cant. Unitaria, Unidad (M3).
  - Fila 2: Cantidad Total, **Precio Material**, **Precio Flete**. Ocupan el lugar de "Modo Cálculo" y "Precio Unitario".
  - Fila 3: Precio Total, (vacío), Forma de Pago.
- Observaciones y foto quedan debajo, igual que antes.

## Patente del transporte tercero
- El campo Patente Tercero queda siempre habilitado para cualquier transporte (tercero, cliente o Calamina Sur). Se guarda en el remito y se ve en la tabla (columna Vehículo / Pat.) y en el Excel.
- Si Tipo Transporte es un tercero y la patente está vacía, aparece un aviso suave antes de guardar, sin bloquear.

## Detalles técnicos
- Solo `CanteraRemitosPanel.tsx`: reordenar celdas del grid de 3 columnas. "Desde" usa un input de solo lectura con el número y el nombre de la obra cantera (busca la obra "Cantera San Vicente" en `obras` para mostrar su número).
- `patente_tercero` ya existe en la tabla y en el guardado. Se agrega el aviso `window.confirm` cuando `modo === "tercero" && !patente`.
