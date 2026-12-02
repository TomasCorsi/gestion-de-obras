import { describe, expect, it } from "vitest";
import { estadoPlanillaPago, pagosListos } from "./planillaPagos";

const activo = { activo: true, modalidad_pago: "mensual", numero_cuenta: "405732563502" };
const inactivo = { ...activo, activo: false };

describe("personal inactivo en la planilla bancaria", () => {
  it("identifica al inactivo antes de validar modalidad o cuenta, incluso en vacaciones", () => {
    expect(estadoPlanillaPago(inactivo, ["mensual"])).toBe("inactivo");
    expect(estadoPlanillaPago(inactivo, ["vacaciones"])).toBe("inactivo");
    expect(estadoPlanillaPago({ ...inactivo, numero_cuenta: null }, ["quincenal"])).toBe("inactivo");
  });

  it("excluye inactivos de pagos y total aunque tuvieran un estado listo anterior", () => {
    const rows = [
      { status: "listo" as const, empleado: activo, importe: 1000 },
      { status: "listo" as const, empleado: inactivo, importe: 9000 },
    ];
    const pagos = pagosListos(rows);
    expect(pagos).toEqual([rows[0]]);
    expect(pagos.reduce((sum, row) => sum + row.importe, 0)).toBe(1000);
    expect(pagosListos([rows[1]])).toEqual([]);
  });

  it("conserva las validaciones de los empleados activos", () => {
    expect(estadoPlanillaPago(activo, ["mensual"])).toBe("listo");
    expect(estadoPlanillaPago(activo, ["quincenal"])).toBe("modalidad_incorrecta");
    expect(estadoPlanillaPago(activo, ["vacaciones"])).toBe("listo");
    expect(estadoPlanillaPago({ ...activo, numero_cuenta: null }, ["mensual"])).toBe("sin_cuenta");
    expect(estadoPlanillaPago(undefined, ["mensual"])).toBe("no_encontrado");
  });
});