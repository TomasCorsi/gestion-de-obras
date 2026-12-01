# Pantalla en blanco
## Facturas y órdenes de compra
- [x] Vincular OC por proveedor, copiar o asociar renglones y comparar cantidades/precios sin modificar la OC.
- [x] Controlar cantidades acumuladas, aprobación de diferencias y cierre justificado de saldos pendientes; controles en servidor.
- [x] 41 pruebas pasan; con sesión real se guardó factura parcial, aprobó precio, invalidó aprobación al editar y comprobó recuperación completa ante error. Datos temporales retirados.
- [ ] Confirmación contable y cierre de saldo desde pantalla: requieren ejercicio contable autorizado; no crear ejercicio para la prueba.
- [ ] Comparación automática con remito de recepción: falta un circuito de recepción de proveedores relacionado con la OC (los remitos actuales son operativos, no acreditan esa recepción).
## Buscadores de carga de Contabilidad
- [x] Desplegables buscables en todos los formularios contables y pantallas compartidas; obras y máquinas por número o nombre.
- [x] 123 pruebas aprobadas; búsqueda y selección de recursos verificadas con sesión real, además de comprobantes, pagos/cobros, asientos, cuentas, centros, órdenes, gastos y empresa. No se guardaron movimientos de prueba.
## Revisión de avisos de monitoreo
- [x] Fotos: almacenamiento privado existente y políticas de carga/lectura verificados; aviso descartado.
- [x] Subcentros sugeridos: códigos sin colisiones y revisión antes de guardar; 37 pruebas aprobadas, compilación correcta e interfaz con sesión real verificada sin guardar datos de prueba.
## Remitos de máquinas
- [x] Carga, edición y Excel de varias máquinas en un remito; guardado y edición de dos renglones verificados con sesión real, pruebas aprobadas.

- [x] Recuperación visible ante fallos de carga y reintento verificados en navegador.
- [x] Reemplazo de limpieza en `/sw.js`; dos pruebas pasan y no se registra caché nuevo.
- [x] Acceso con sesión verificado en Partes Diarios; sin errores de compilación.
- [ ] Publicación y comprobación en el Android afectado: requieren publicación del usuario y prueba en ese teléfono. La limpieza pausa temporalmente offline y push; conserva icono y borradores.- [x] Empleados (maquinista/chofer) veían "No se pudo abrir la aplicación": canal de documentos duplicado; corregido y verificado simulando maquinista.
- [ ] Publicar y confirmar en celulares de empleados (requiere publicación del usuario).

- [ ] Contabilidad Fase 0A: validar en borrador aislado (plan en .lovable/plan.md); producción intacta. Bloqueado: crear borrador en el próximo mensaje.

## Contabilidad – verificaciones operativas pendientes (núcleo 0A–0C)
- [ ] Concurrencia real: dos usuarios confirmando asientos / cerrando período a la vez (numeración sin huecos ni duplicados). Bloqueo: requiere dos sesiones simultáneas reales.
- [ ] Ingreso con sesión real de contador (hoy no existe usuario con rol contador). Bloqueo: asignar el rol a la persona real.
- [ ] Confirmar/Revertir desde la pantalla con datos reales (probado solo en transacción revertida).
- [ ] Fechas reales del ejercicio fiscal de Calamina Sur antes de crear el primer ejercicio (no crear 2026 automáticamente).

## Contabilidad 1B (centros de costo) — aplicada
- [x] Tablas, validaciones, 6 centros iniciales, pantalla e imputación por línea
- [ ] Pendiente: prueba de concurrencia real con dos sesiones (no se ejecuta en base productiva)
- [ ] Pendiente: prueba con sesión real de contador (no existe usuario contador)
- [ ] Pendiente 1A: corregir CUIT inválidos de terceros usados; usar cuenta específica por cliente/proveedor al generar asientos
- [ ] Pendiente: definir con el contador qué cuentas exigen imputación analítica obligatoria

## Contabilidad 1C — pantallas
- [x] Repartos por ítem, vínculos operativos, generar/regenerar borrador, etapas y bloqueos
- [x] Regresión 1B (control de importes, corregido en 0030)
- [ ] Prueba de recuperación de funciones (bloqueada: falta forma segura de validarla fuera de producción)
- [ ] Vínculos de notas de crédito con factura original
- [ ] Sesión real de contador y concurrencia real

## Inicio Contable (launcher) — cerrado
- [x] Breadcrumb sin duplicar "Inicio Contable" (botón de regreso conservado) y buscador con jerarquía, iconos y "Próximamente" claro; 81 pruebas pasan y verificación visual en navegador aprobada.
- [ ] Pendiente (no bloquea): prueba con cuenta real de contador.
- [ ] Pendiente (no bloquea): prueba responsive real en celular.

- [x] Administrador conserva acceso completo a Proveedores, Órdenes de Compra y Gastos Generales; contador sin cambios.
- [x] Navegación por proveedor_id / tercero_id y mensaje sin ficha fiscal; 93 pruebas pasan y compilación correcta. Interfaz real: órdenes por ID (sin registros del proveedor probado) y mensaje sin ficha. Comprobantes vinculados verificados con respuestas simuladas sin persistencia.
- [ ] Verificar comprobantes desde un proveedor con ficha fiscal real vinculada: no hay proveedores activos vinculados disponibles en la sesión probada; no se crean datos de prueba.

## Contabilidad 1D — Operación paralela (diseño aprobado, sin ejecutar)
- [ ] Migración modo paralelo/oficial + bloqueo de fecha mínima. Bloqueo: autorización explícita para migrar.
- [ ] Crear ejercicio paralelo 01/11/2026–31/07/2027. Bloqueo: contador confirma fecha de inicio.
- [ ] Advertencia "Modo paralelo" en Contabilidad y en exportaciones.
- [ ] Datos fiscales de empresa y plan de cuentas validado. Bloqueo: datos del contador.
- [ ] Fases futuras: cuentas corrientes, Libro Banco, retenciones/percepciones, circuito NC, cierre de ejercicio, apertura 01/08/2027, exportaciones legales.
- [ ] Confirmar con el contador: significado de columna Mon. y cuentas automáticas compras (421190) y percepciones (114103)
## Ventas (modelo CONTAD)
- [x] Factura X / NC X sin CAE, fuera del Libro IVA.
- [x] Condición de venta con vencimiento automático, CAE manual, referencia del cliente, cuentas del asiento al pie.
- [x] Asociar remitos (viajes, materiales, máquinas) a la factura y filtro Facturados/Sin facturar en Remitos.
