export interface VacacionParaSaldo {
  id?: string;
  personal_id: string;
  anio_correspondiente: number | null;
  dias_totales: number;
  motivo: string;
}

export interface SaldoVacaciones {
  antiguedad: number | null;
  diasHabiles: number | null;
  esProporcional: boolean;
  diasCorrespondientes: number | null;
  diasUsados: number;
  diasRestantes: number | null;
}

function fechaLocal(fecha: string): Date | null {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  if (!anio || !mes || !dia) return null;
  const resultado = new Date(anio, mes - 1, dia);
  if (
    resultado.getFullYear() !== anio ||
    resultado.getMonth() !== mes - 1 ||
    resultado.getDate() !== dia
  ) {
    return null;
  }
  return resultado;
}

export function calcularAntiguedadAlCierre(
  fechaIngreso: string | null,
  anio: number,
): number | null {
  if (!fechaIngreso) return null;
  const ingreso = fechaLocal(fechaIngreso);
  if (!ingreso) return null;

  let antiguedad = anio - ingreso.getFullYear();
  const aniversario = new Date(anio, ingreso.getMonth(), ingreso.getDate());
  const cierre = new Date(anio, 11, 31);
  if (aniversario > cierre) antiguedad -= 1;
  return antiguedad;
}

export function contarDiasHabilesVacaciones(
  fechaIngreso: string | null,
  anio: number,
  feriados: string[] = [],
): number | null {
  if (!fechaIngreso) return null;
  const ingreso = fechaLocal(fechaIngreso);
  if (!ingreso) return null;

  const cierre = new Date(anio, 11, 31);
  const inicioAnio = new Date(anio, 0, 1);
  const actual = ingreso > inicioAnio ? new Date(ingreso) : inicioAnio;
  if (actual > cierre) return 0;

  const feriadosSet = new Set(feriados);
  let dias = 0;

  while (actual <= cierre) {
    const iso = `${actual.getFullYear()}-${String(actual.getMonth() + 1).padStart(2, "0")}-${String(actual.getDate()).padStart(2, "0")}`;
    if (actual.getDay() !== 0 && !feriadosSet.has(iso)) dias += 1;
    actual.setDate(actual.getDate() + 1);
  }

  return dias;
}

export function calcularDiasBase(antiguedad: number): number {
  if (antiguedad < 5) return 14;
  if (antiguedad < 10) return 21;
  if (antiguedad < 20) return 28;
  return 35;
}

function cumpleSeisMesesAlCierre(fechaIngreso: string, anio: number): boolean {
  const ingreso = fechaLocal(fechaIngreso);
  if (!ingreso) return false;

  const seisMesesDesdeIngreso = new Date(
    ingreso.getFullYear(),
    ingreso.getMonth() + 6,
    ingreso.getDate(),
  );
  return seisMesesDesdeIngreso <= new Date(anio, 11, 31);
}

export function calcularDiasCorrespondientes(
  fechaIngreso: string | null,
  anio: number,
  feriados: string[] = [],
): number | null {
  const antiguedad = calcularAntiguedadAlCierre(fechaIngreso, anio);
  if (antiguedad === null) return null;

  const diasHabiles = contarDiasHabilesVacaciones(fechaIngreso, anio, feriados);
  if (diasHabiles === 0) return 0;
  if (antiguedad < 1 && !cumpleSeisMesesAlCierre(fechaIngreso, anio)) {
    return Math.floor((diasHabiles ?? 0) / 20);
  }
  return calcularDiasBase(antiguedad);
}

export function calcularDiasUsados(
  vacaciones: VacacionParaSaldo[],
  personalId: string,
  anio: number,
  excluirVacacionId?: string,
): number {
  return vacaciones
    .filter(
      (vacacion) =>
        vacacion.personal_id === personalId &&
        vacacion.motivo === "vacaciones" &&
        vacacion.anio_correspondiente === anio &&
        vacacion.id !== excluirVacacionId,
    )
    .reduce((total, vacacion) => total + vacacion.dias_totales, 0);
}

export function calcularSaldoVacaciones({
  vacaciones,
  personalId,
  anio,
  fechaIngreso,
  feriados = [],
  excluirVacacionId,
}: {
  vacaciones: VacacionParaSaldo[];
  personalId: string;
  anio: number;
  fechaIngreso: string | null;
  feriados?: string[];
  excluirVacacionId?: string;
}): SaldoVacaciones {
  const antiguedad = calcularAntiguedadAlCierre(fechaIngreso, anio);
  const diasHabiles = contarDiasHabilesVacaciones(fechaIngreso, anio, feriados);
  const diasCorrespondientes = calcularDiasCorrespondientes(fechaIngreso, anio, feriados);
  const diasUsados = calcularDiasUsados(vacaciones, personalId, anio, excluirVacacionId);

  return {
    antiguedad,
    diasHabiles,
    esProporcional:
      antiguedad !== null &&
      antiguedad < 1 &&
      !cumpleSeisMesesAlCierre(fechaIngreso ?? "", anio),
    diasCorrespondientes,
    diasUsados,
    diasRestantes:
      diasCorrespondientes === null ? null : diasCorrespondientes - diasUsados,
  };
}
