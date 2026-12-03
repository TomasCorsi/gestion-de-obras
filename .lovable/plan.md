# Remitos cantera (Cantera San Vicente)

## Qué cambia para el usuario
- Nueva pestaña **Remitos cantera** en Remitos, junto a Viajes, Materiales y Máquinas.
- Cada remito de cantera tiene dos precios en lugar de un precio unitario:
  - **Precio material**: se multiplica por la cantidad (m³, tn, etc.).
  - **Precio flete**: se carga en cada remito y se elige si es **por m³** o **por viaje**. Siempre se puede editar, sin importar quién transporta.
- El importe se muestra separado: material, flete y total.
- **Transporte**: Camión propio / Cliente / Tercero (con nombre del tercero).
  - Con **camión propio** se pide camión, chofer y cantidad de viajes, y se genera automáticamente el viaje del camionero en Remitos de viajes, igual que en Remitos de materiales. Si después se cambia el transporte o se borra el remito, ese viaje se actualiza o se borra.
  - Con cliente o tercero no se crea ningún viaje.
- Datos del remito: fecha, número, cliente, obra o destino, material, sector de obra (opcional), cantidad, unidad, observaciones y foto.
- La lista tiene los mismos filtros, buscador, totales, Liquidado/Sin liquidar, Facturado/Sin facturar y exportación a Excel que las otras pestañas, con columnas Material, Flete y Total.
- Los remitos que ya están cargados en Remitos de viajes desde Cantera San Vicente **no se mueven**. La nueva sección empieza con los remitos nuevos.

## Detalles técnicos
- Nueva tabla `remitos_cantera` con: fecha, numero_remito, cliente_id/cliente (texto), obra_destino_id, hasta, material_id, tipo_material, sector_obra, cantidad, unidad, precio_material, precio_flete, flete_modo ('m3'|'viaje'), transporte ('propio'|'cliente'|'tercero'), transporte_tercero, camion_id, chofer_id, cantidad_viajes, observaciones, foto_url, liquidado/liquidado_at/liquidado_by, created_by. GRANT + RLS con los mismos permisos que `remitos_materiales` (can_view_remitos / admin / remitero).
- Nueva columna nullable `remitos.remito_cantera_id` para enlazar el viaje del camionero, con el mismo patrón que `remito_material_id` (crear/actualizar/borrar al guardar, desde Cantera San Vicente hacia el destino).
- Helper puro `totalRemitoCantera({cantidad, precio_material, precio_flete, flete_modo, cantidad_viajes})` en `src/lib`, con tests: flete por m³ = cantidad × flete; por viaje = viajes × flete.
- Nuevo `CanteraRemitosPanel.tsx` basado en `MaterialesRemitosPanel` (reusa SectorObraField, RemitoFoto, controles y combos buscables); pestaña añadida en `src/pages/Remitos.tsx` con estado en la URL.
- Extender exportación Excel y liquidaciones (cliente/obra) para incluir la hoja/filas de cantera con material y flete separados; extender `marcar_remitos_liquidados` y el vínculo de facturas de venta (`contab_cbte_remitos`) para aceptar el tipo cantera.
- Registrar en AGENTS.md la regla: los remitos de cantera separan material y flete y, con camión propio, generan un viaje enlazado.
