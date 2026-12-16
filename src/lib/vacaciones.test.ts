import { describe, expect, it } from "vitest";
import {
  calcularAntiguedadAlCierre,
  calcularDiasCorrespondientes,
  calcularDiasUsados,
  calcularSaldoVacaciones,
  contarDiasHabilesVacaciones,
} from "./vacaciones";

describe("vacaciones proporcionales para menos de un año", () => {
  it("19 días hábiles no alcanzan para un día de vacaciones", () => {
    expect(contarDiasHabilesVacaciones("2026-12-10", 2026)).toBe(19);
    expect(calcularDiasCorrespondientes("2026-12-10", 2026)).toBe(0);
  });

  it("20 días hábiles corresponden a un día", () => {
    expect(contarDiasHabilesVacaciones("2026-12-09", 2026)).toBe(20);
    expect(calcularDiasCorrespondientes("2026-12-09", 2026)).toBe(1);
  });

  it("21 días hábiles conservan un día y descartan la fracción", () => {
    expect(contarDiasHabilesVacaciones("2026-12-08", 2026)).toBe(21);
    expect(calcularDiasCorrespondientes("2026-12-08", 2026)).toBe(1);
  });

  it("39 días hábiles corresponden a un día", () => {
    expect(contarDiasHabilesVacaciones("2026-11-17", 2026)).toBe(39);
    expect(calcularDiasCorrespondientes("2026-11-17", 2026)).toBe(1);
  });

  it("40 días hábiles corresponden a dos días", () => {
    expect(contarDiasHabilesVacaciones("2026-11-16", 2026)).toBe(40);
    expect(calcularDiasCorrespondientes("2026-11-16", 2026)).toBe(2);
  });

  it("incluye los sábados y excluye los domingos", () => {
    const desdeSabado = contarDiasHabilesVacaciones("2026-12-05", 2026);
    const desdeDomingo = contarDiasHabilesVacaciones("2026-12-06", 2026);
    const desdeLunes = contarDiasHabilesVacaciones("2026-12-07", 2026);
    expect(desdeSabado).toBe((desdeDomingo ?? 0) + 1);
    expect(desdeDomingo).toBe(desdeLunes);
  });

  it("excluye los feriados registrados", () => {
    expect(contarDiasHabilesVacaciones("2026-12-09", 2026, ["2026-12-09"])).toBe(19);
    expect(calcularDiasCorrespondientes("2026-12-09", 2026, ["2026-12-09"])).toBe(0);
  });
});

describe("asignación completa desde los seis meses", () => {
  it("otorga 14 días a Lucas Bazán, ingresado el 02/03/2026", () => {
    expect(calcularDiasCorrespondientes("2026-03-02", 2026)).toBe(14);
  });

  it("distingue seis meses cumplidos de menos de seis meses al cierre", () => {
    expect(calcularDiasCorrespondientes("2026-06-30", 2026)).toBe(14);
    expect(calcularDiasCorrespondientes("2026-07-01", 2026)).toBe(7);
  });

  it("no supera los 14 días para ingresos de comienzo de año", () => {
    expect(calcularDiasCorrespondientes("2026-01-07", 2026)).toBe(14);
  });
});

describe("vacaciones por antigüedad al 31 de diciembre", () => {
  it.each([
    ["2010-06-30", 2026, 16, 28],
    ["2021-01-01", 2026, 5, 21],
    ["2025-12-31", 2026, 1, 14],
  ])("calcula antigüedad y escala para %s", (fecha, anio, antiguedad, dias) => {
    expect(calcularAntiguedadAlCierre(fecha, anio)).toBe(antiguedad);
    expect(calcularDiasCorrespondientes(fecha, anio)).toBe(dias);
  });

  it("no asigna días si el ingreso es posterior al año consultado", () => {
    expect(calcularDiasCorrespondientes("2027-01-01", 2026)).toBe(0);
  });

  it("no inventa 14 días cuando falta la fecha de ingreso", () => {
    expect(calcularDiasCorrespondientes(null, 2026)).toBeNull();
  });
});

describe("saldo anual de vacaciones", () => {
  const vacaciones = [
    { id: "v2025", personal_id: "p1", anio_correspondiente: 2025, dias_totales: 10, motivo: "vacaciones" },
    { id: "v2026", personal_id: "p1", anio_correspondiente: 2026, dias_totales: 4, motivo: "vacaciones" },
    { id: "licencia", personal_id: "p1", anio_correspondiente: 2026, dias_totales: 8, motivo: "licencia_medica" },
    { id: "otro", personal_id: "p2", anio_correspondiente: 2026, dias_totales: 7, motivo: "vacaciones" },
  ];

  it("descuenta solo vacaciones del empleado y año seleccionados", () => {
    expect(calcularDiasUsados(vacaciones, "p1", 2026)).toBe(4);
    expect(calcularDiasUsados(vacaciones, "p1", 2025)).toBe(10);
  });

  it("excluye la solicitud actual al editar", () => {
    expect(calcularDiasUsados(vacaciones, "p1", 2026, "v2026")).toBe(0);
  });

  it("muestra un saldo negativo si se superaron los días", () => {
    const saldo = calcularSaldoVacaciones({
      vacaciones,
      personalId: "p1",
      anio: 2026,
      fechaIngreso: "2026-12-08",
    });
    expect(saldo.diasCorrespondientes).toBe(1);
    expect(saldo.diasRestantes).toBe(-3);
  });
});
