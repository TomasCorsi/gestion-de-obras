import { describe, it, expect } from "vitest";
import { esTipoX, vaAlLibroIva, vencimientoPorPlazo, remitosARenglones } from "./ventas";

describe("Factura X", () => {
  it("FA_X y NC_X son X y quedan fuera del Libro IVA", () => {
    expect(esTipoX("FA_X")).toBe(true);
    expect(esTipoX("NC_X")).toBe(true);
    expect(vaAlLibroIva("FA_X")).toBe(false);
    expect(vaAlLibroIva("FA_A")).toBe(true);
  });
});

describe("condición de venta", () => {
  it("contado vence el mismo día", () => expect(vencimientoPorPlazo("2026-12-01", "contado", 30)).toBe("2026-12-01"));
  it("plazo suma días, cruzando de año", () => expect(vencimientoPorPlazo("2026-12-15", "plazo", 30)).toBe("2027-01-14"));
});

describe("remitos a renglones", () => {
  const base = { tipo: "viaje" as const, fecha: "2026-12-01", obra_id: "o1", maquinaria_id: null, unidad: "m3" };
  it("agrupa remitos con mismo detalle y precio unitario", () => {
    const r = remitosARenglones([
      { ...base, id: "1", numero: "10", detalle: "Tosca", cantidad: 10, importe: 1000 },
      { ...base, id: "2", numero: "11", detalle: "Tosca", cantidad: 5, importe: 500 },
      { ...base, id: "3", numero: "12", detalle: "Tosca", cantidad: 5, importe: 600 },
    ], true);
    expect(r).toHaveLength(2);
    expect(r[0].cantidad).toBe(15);
    expect(r[0].precio_unit).toBe(100);
  });
  it("sin agrupar deja un renglón por remito", () => {
    expect(remitosARenglones([{ ...base, id: "1", numero: "10", detalle: "Tosca", cantidad: 2, importe: 200 }, { ...base, id: "2", numero: "11", detalle: "Tosca", cantidad: 2, importe: 200 }], false)).toHaveLength(2);
  });
});
