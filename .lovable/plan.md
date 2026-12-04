# Filtros de Remitos cantera como en Remitos de viajes

## Qué cambia para el usuario
- La barra de filtros de Remitos cantera pasa a ser igual a la de Remitos de viajes: buscador, rango de fechas y filtros tipo Excel en cada columna (icono de filtro en el encabezado), con marcado en rojo cuando hay selección.
- Cliente, Obra/Destino, Material, Transporte, Chofer, Vehículo, Sector de obra y Forma de pago permiten elegir varios valores a la vez.
- Cliente y Obra filtran por lo que se ve en la tabla, así también funcionan los remitos históricos que tienen el cliente u obra cargados como texto y no vinculados.
- Las tarjetas de totales y el orden por número de remito siguen respetando los filtros.
- «Limpiar filtros» borra todo.

## Pasos
1. Confirmar con los datos por qué hoy el filtro de Cliente/Obra no encuentra remitos (se espera: históricos con destino/cliente solo como texto).
2. Reemplazar los selectores simples por el mismo componente de filtros de columnas que usa Remitos de viajes.
3. Probar en pantalla: elegir dos clientes, dos obras, combinar con fechas y verificar totales.

## Detalles técnicos
- `CanteraRemitosPanel.tsx`: quitar `clienteF/obraF/materialF/transpF` (Pick) y usar `useGridFilters` + `GridFilterToolbar` de `@/components/shared/GridFilterToolbar`, con `ColumnFilterConfig` sobre los valores mostrados (`d.Cliente`, `d.Destino`, `d.Material`, `transporte`, etc.).
- `CanteraRemitosGrid.tsx`: encabezados con `ColumnFilterHeader`, igual que `RemitosDataGrid.tsx`.
- Estado de filtros sincronizado en la URL como en viajes.

# Separar precio material y flete en remitos cantera sin flete

## Regla
- Solo remitos de cantera de **Tosca** y **Relleno** con flete en 0.
- Precio material: $4.000/m³ hasta el 14/11/2026; $5.000/m³ desde el 15/11/2026.
- Precio flete = precio por m³ que tiene hoy − precio material. El total del remito no cambia.

## Lo que muestran los datos
- 3.863 remitos de Tosca y 62 de Relleno tienen flete en 0.
- 100 de ellos (47 Tosca, 53 Relleno) tienen hoy un precio menor al del material (por ejemplo $3.000 o $0): el flete quedaría negativo. Esos no se tocan y se listan para revisarlos a mano.
- Otros materiales (Suelo seleccionado, Frezado, Traslado, Tierra negra, Movimiento interno) no se modifican.

## Pasos
1. Guardar copia de los precios actuales de los remitos afectados.
2. Actualizar precio material y precio flete según la regla.
3. Verificar que la suma total en $ y m³ sea idéntica antes y después.
4. Entregar el listado de los 100 remitos excluidos.
