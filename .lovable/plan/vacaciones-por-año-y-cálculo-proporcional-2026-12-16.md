# Vacaciones por año y cálculo proporcional

## Resultado esperado

Al cargar o editar vacaciones se podrá elegir el año al que pertenecen. Para el empleado y año seleccionados se verán los días que le corresponden, los ya utilizados, los restantes y cómo quedará el saldo con la carga actual.

## Cambios funcionales

### Carga y edición

- Agregar el campo obligatorio «Año de vacaciones» cuando el motivo sea «Vacaciones». Se propondrá por defecto el año de la fecha de inicio, pero podrá cambiarse de forma independiente.
- Mostrar junto al formulario: «Corresponden», «Usados», «Restantes» y «Quedarían después de esta carga».
- Recalcular el resumen al cambiar empleado, año o fechas. Al editar, excluir la solicitud actual de los días usados para no descontarla dos veces.
- Avisar cuando los días cargados superen el saldo disponible y mostrar el resultado negativo, en lugar de ocultarlo como cero.
- Guardar y mostrar el año en el listado, el detalle y la exportación de vacaciones no pagadas.

### Saldos por empleado

- Agregar un selector de año en «Saldo por Empleado».
- Calcular «Corresponden», «Usados» y «Restantes» para ese año, no por el año calendario actual.
- Descontar únicamente registros con motivo «Vacaciones»; licencias médicas, permisos personales y otros motivos no consumirán el saldo.
- Mantener el calendario ordenado por las fechas reales de goce, sin cambiar su funcionamiento.

### Regla para menos de un año

- Tomar la antigüedad al 31 de diciembre del año de vacaciones seleccionado.
- Si el empleado tiene menos de un año en esa fecha, calcular un día de vacaciones por cada 20 días hábiles y descartar la fracción final: 19 días hábiles corresponden a 0; 20 a 1; 40 a 2.
- Contar como hábiles los días de lunes a sábado entre el ingreso y el 31 de diciembre, excluyendo domingos y los feriados registrados en RRHH. Actualmente no hay feriados cargados, por lo que inicialmente solo se excluirán los domingos.
- Si el ingreso es posterior al año consultado, corresponderán 0 días.
- Si falta la fecha de ingreso, no asumir automáticamente 14 días: mostrar que el cálculo está pendiente de completar ese dato.
- Para empleados con un año o más al 31 de diciembre, conservar las escalas actuales: menos de 5 años, 14 días; de 5 a 9, 21; de 10 a 19, 28; y 20 o más, 35.

## Datos existentes

- Agregar a `vacaciones` el campo `anio_correspondiente`, obligatorio para registros con motivo «Vacaciones».
- Completar los 72 registros actuales sin cambiar fechas, días, empleados, estado de pago ni observaciones: asignar 2025 a las 58 vacaciones ya pagadas —incluidas las 37 cuyo goce comenzó en 2026— y 2026 a las 14 no pagadas, según su fecha de inicio.
- Aplicar esa asignación por pago únicamente a los registros históricos. Marcar una vacación como pagada en el futuro no cambiará automáticamente su año.
- Mantener las reglas de acceso actuales: cada empleado ve sus propias vacaciones y administradores/capataces conservan la gestión completa.
- Los cuatro empleados activos sin fecha de ingreso quedarán señalados para revisión; no se inventará una fecha ni un saldo.

## Detalles técnicos

- Centralizar las reglas en un módulo compartido `src/lib/vacaciones.ts`, con fechas interpretadas en horario local y sin cálculos duplicados entre el formulario y la tabla de saldos.
- Actualizar `useVacaciones`, `VacacionesTab`, `SaldoVacacionesTable` y `ExportVacacionesDialog` para usar el nuevo campo y las reglas compartidas.
- Reutilizar `useFeriados` y la tabla `rrhh_feriados` para excluir feriados.
- Aplicar una migración aditiva en Lovable Cloud para el año y su validación, con actualización de los registros históricos.

## Verificación

- Pruebas para 19, 20, 21, 39 y 40 días hábiles; sábados incluidos; domingos y feriados excluidos; ingreso a mitad de año; cambio de escala por antigüedad y fecha de ingreso faltante.
- Pruebas de saldo por año, exclusión de otros motivos y edición sin doble descuento.
- Comprobar en pantalla el resumen al seleccionar empleado y año, el saldo proyectado y el selector de año, sin modificar vacaciones reales.
- Confirmar que las 58 vacaciones históricas pagadas quedan asignadas a 2025, las 14 no pagadas a 2026 y todas conservan sus datos originales.
