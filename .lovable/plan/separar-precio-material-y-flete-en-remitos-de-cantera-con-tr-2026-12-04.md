# Separar precio material y flete en remitos de cantera con transporte

## Qué se cambia
Remitos de Cantera de **todos los materiales** (Tosca, Relleno, Suelo seleccionado y Tierra negra), con **flete en 0** y **con transporte** (camión propio o tercero). Los que retira el cliente no se tocan.

Regla:
- Precio material: $4.000 por m³ hasta el 14/11/2026, y $5.000 por m³ desde el 15/11/2026.
- Precio flete: el precio actual por m³ menos el precio material.
- El total de cada remito no cambia.

## Remitos alcanzados (según la base de hoy)
```text
Material            Transporte  Período            Remitos
Tosca               Propio      hasta 14/11/2026   361
Tosca               Propio      desde 15/11/2026    44
Tosca               Tercero     hasta 14/11/2026   103
Tosca               Tercero     desde 15/11/2026     2
Suelo seleccionado  Tercero     hasta 14/11/2026   513
Tierra negra        Tercero     hasta 14/11/2026     4
Relleno             Propio      hasta 14/11/2026     1
Total                                            1.028
```
- Ninguno tiene un precio actual menor al del material, así que no hay fletes negativos.
- 5 remitos tienen un precio igual al del material: quedan con flete $0.
- Los que retira el cliente quedan como están.

## Controles
- Antes de cambiar nada se guarda una copia de los precios de esos 1.028 remitos.
- Antes y después se compara el total en pesos de los 1.028 remitos: tiene que dar lo mismo.
- Los viajes de los camioneros vinculados no cambian.
- Queda anotada la regla de precios de material en la memoria del proyecto.

## Detalles técnicos
- Tabla de respaldo `remitos_cantera_backup_precios_2026_12` (id, precio_material, precio_flete).
- UPDATE remitos_cantera SET precio_flete = precio_material - X, precio_material = X, donde X vale 4000 o 5000 según la fecha, para cualquier material, precio_flete = 0 y transporte <> 'cliente'.
