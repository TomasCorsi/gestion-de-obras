type PersonalDbError = {
  code?: string;
  message?: string;
  details?: string | null;
};

export function getPersonalErrorMessage(
  error: PersonalDbError,
  action: "crear" | "actualizar",
): string {
  const detail = `${error.message ?? ""} ${error.details ?? ""}`;

  if (error.code === "23505") {
    if (/personal_dni_key|\(dni\)/i.test(detail)) {
      return "El DNI ya está registrado por otro empleado. Buscalo en Personal para editar ese empleado o corregí el dato.";
    }
    if (/personal_numero_cuenta_unique|\(numero_cuenta\)/i.test(detail)) {
      return "El número de cuenta bancaria ya está registrado por otro empleado.";
    }
    if (/personal_user_id_unique|\(user_id\)/i.test(detail)) {
      return "Ese usuario ya está vinculado a otro empleado.";
    }
    return "Ya existe un empleado con uno de los datos únicos ingresados. Revisá el DNI y el número de cuenta.";
  }

  return `Error al ${action} personal: ${error.message || "no se pudo completar la operación."}`;
}
