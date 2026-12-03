# Remitos cantera: formulario como el de antes + precio flete

## Qué ve Franco
El formulario de "Nuevo remito cantera" pasa a tener el mismo orden, las mismas secciones y los mismos nombres de campo que el que Franco usaba en Remitos de viajes. Solo cambia el precio, que ahora se separa en material y flete.

- **Datos Generales:** Fecha, Remito Local.
- **Cliente Cantera:** Cliente.
- **Logística:** Desde (fijo: Cantera San Vicente), Hasta (Obra), Tipo Material (por defecto Tosca, con "Agregar tipo"), Sector, Tipo Transporte (la misma lista de antes: Calamina Sur, japones, Cato, etc., con "Agregar transporte").
- **Vehículo:** Maquinaria, Patente Tercero. El chofer aparece solo si el transporte es Calamina Sur.
- **Cantidades y Precios:** Cant. Viajes, Cant. Unitaria, Unidad (M3), Cantidad Total (se calcula sola), **Precio Material**, **Precio Flete** y Precio Total (m³ × (material + flete)).
- **Forma de Pago** y **Observaciones**, igual que antes. La foto queda al final.
- La ventana tiene el mismo tamaño y las mismas teclas para guardar y cancelar que el formulario anterior.

## Reglas que se mantienen
- Si Tipo Transporte es Calamina Sur, el remito cuenta como camión propio y se crea el viaje del camionero, igual que ahora. Si es otro transporte, se toma como tercero con ese nombre. Si no se elige transporte, lo retira el cliente.
- Material y flete siempre por m³.

## Datos
- Se agregan Forma de Pago y Patente Tercero a los remitos cantera.
- En los 4.363 remitos que ya se pasaron, se completan esos dos datos desde el respaldo. Además se separa el nombre del transporte de la patente, que quedaron juntos en un solo dato.

## Detalles técnicos
- Migración: `ALTER TABLE remitos_cantera ADD COLUMN forma_pago text, ADD COLUMN patente_tercero text`. Luego un UPDATE desde `remitos_backup_cantera_2026_12` vía `migrado_de_remito_id`: patente_tercero, forma_pago y transporte_tercero = tipo_transporte original (cuando no es propio).
- `CanteraRemitosPanel`: reescribir el `Dialog` con `SectionTitle` y una grilla de 3 columnas, usando Combobox con `allowCustom` y `TIPO_TRANSPORTE_OPTIONS` reutilizado de `RemitoQuickFormDialog` (exportarlo).
- Para el transporte se guarda el modo (`propio` cuando el nombre es "Calamina Sur") y el nombre se guarda en `transporte_tercero`, sumado al helper en `remitosCantera.ts` con su test.
- La grilla muestra la patente desde la nueva columna.
