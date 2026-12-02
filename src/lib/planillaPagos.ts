export type EstadoPlanillaPago = "listo" | "inactivo" | "sin_cuenta" | "no_encontrado" | "modalidad_incorrecta";
export type ModalidadPlanillaPago = "mensual" | "quincenal" | "vacaciones";

interface EmpleadoPlanilla {
  activo: boolean;
  modalidad_pago: string | null;
  numero_cuenta: string | null;
}

export function estadoPlanillaPago(
  empleado: EmpleadoPlanilla | undefined,
  modalidades: ModalidadPlanillaPago[],
): EstadoPlanillaPago {
  if (!empleado) return "no_encontrado";
  if (!empleado.activo) return "inactivo";
  const modalidad = empleado.modalidad_pago || "mensual";
  if (!modalidades.includes("vacaciones") && !modalidades.some(m => m === modalidad)) {
    return "modalidad_incorrecta";
  }
  return empleado.numero_cuenta ? "listo" : "sin_cuenta";
}

export function pagosListos<T extends { status: EstadoPlanillaPago; empleado?: EmpleadoPlanilla }>(rows: T[]): T[] {
  return rows.filter(row => row.status === "listo" && row.empleado?.activo === true);
}