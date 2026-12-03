# Pasar remitos de Cantera San Vicente a "Remitos cantera"

## Qué se hace
- Los ~4.415 remitos de Cantera San Vicente cargados en "Remitos de viajes" pasan a "Remitos cantera".
- Se conservan fecha, número, cliente, obra, sector, material, m³, camión, chofer, cantidad de viajes, observaciones, foto y estado liquidado.
- Precio material = el precio unitario que tenían. Precio flete = 0. El total queda igual al de hoy.
- Camión propio: el remito sigue figurando como viaje del camionero (no se pierde el registro del chofer), ahora enlazado al remito cantera.
- Camión de cliente o tercero: deja de aparecer en "Remitos de viajes" y queda solo en "Remitos cantera".

## Pasos
1. Respaldo: copia de los remitos afectados antes de tocar nada.
2. Revisión previa: contar cuántos son camión propio / externo, cuántos están liquidados o asociados a una factura, y cuántos tienen material, cliente u obra que no se puedan emparejar. Se informa antes de mover.
3. Mover los datos en una sola operación (todo o nada).
4. Verificar: misma cantidad de remitos, mismos m³ y mismo total en pesos antes y después; abrir la sección y comprobar algunos remitos.
5. Actualizar la regla guardada ("no migrar anteriores") por la nueva decisión.

## Detalles técnicos
- Origen: `remitos` con `desde ILIKE '%san vicente%'` y `remito_cantera_id IS NULL`.
- Mapeo: precio_unitario → precio_material, precio_flete = 0, tipo_transporte → transporte (propio/cliente/tercero), patente_tercero → transporte_tercero, maquinaria_id → camion_id, cantidad → cantidad, material → material_id vía `materiales_catalogo` (normalizado).
- Propio: `UPDATE remitos SET remito_cantera_id = nuevo id`. Externo: borrar la fila de `remitos` solo si no está en `contab_cbte_remitos`; las facturadas quedan propias o se reportan.
- Tabla de respaldo `remitos_backup_cantera_2026_12` con las filas originales.
