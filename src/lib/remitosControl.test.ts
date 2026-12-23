import { describe, expect, it } from "vitest";
import { advertenciaGuardado, contarLiquidadosExcluidos, idsFiltrados, paraLiquidar, resumenControl, textoAccionLiquidacion } from "./remitosControl";

const rows = [
  { id: "a", cliente: "ACME", obra: "101 - Ruta", importe: 1000, liquidado: true },
  { id: "a", cliente: "ACME", obra: "101 - Ruta", importe: 500, liquidado: true },
  { id: "b", cliente: "ACME", obra: "", importe: 0 },
  { id: "c", cliente: "Beta", obra: "102 - Puente", importe: 0 },
];

describe("controles de remitos", () => {
  it("cuenta un remito con varios renglones una sola vez y suma su total", () => {
    const r = resumenControl(rows);
    expect(r.remitos).toBe(3);
    expect(r.total).toBe(1500);
    expect(r.porCliente[0]).toEqual({ nombre: "ACME", total: 1500, remitos: 2 });
  });
  it("detecta remitos sin precio y sin obra", () => {
    const r = resumenControl(rows);
    expect(r.sinPrecio).toBe(2);
    expect(r.sinObra).toBe(1);
  });
  it("filtra por pendiente/liquidado y por alerta", () => {
    expect([...idsFiltrados(rows, "liquidado", "")]).toEqual(["a"]);
    expect([...idsFiltrados(rows, "pendiente", "")]).toEqual(["b", "c"]);
    expect([...idsFiltrados(rows, "", "sin_obra")]).toEqual(["b"]);
  });
  it("la liquidación excluye los ya liquidados salvo que se pida", () => {
    const x = [{ liquidado: true }, { liquidado: false }, {}];
    expect(paraLiquidar(x, false)).toEqual({ rows: [{ liquidado: false }, {}], yaLiquidados: 1 });
    expect(paraLiquidar(x, true).rows.length).toBe(3);
  });
  it("advierte al guardar sin precio u obra", () => {
    expect(advertenciaGuardado({ importe: 10, obra: "x" })).toBeNull();
    expect(advertenciaGuardado({ importe: 0, obra: "" })).toBe("El remito queda sin precio ni obra. ¿Guardarlo igual?");
  });
});

describe("contarLiquidadosExcluidos", () => {
  const viajes = [
    { liquidado: true, fecha: "2026-12-17" },
    { liquidado: false, fecha: "2026-12-17" },
    { liquidado: true, fecha: "2026-11-30" },
  ];
  const otros = [
    { liquidado: true, fecha: "2026-12-16", seccion: "Cantera", remitoId: "c1" },
    { liquidado: true, fecha: "2026-12-22", seccion: "Cantera", remitoId: "c2" },
    { liquidado: true, fecha: "2026-12-18", seccion: "Materiales", remitoId: "m1" },
    { liquidado: true, fecha: "2026-12-18", seccion: "Materiales", remitoId: "m1" },
    { liquidado: false, fecha: "2026-12-18", seccion: "Cantera", remitoId: "c3" },
    { liquidado: true, fecha: "2026-12-15", seccion: "Cantera", remitoId: "c4" },
  ];
  it("cuenta solo los tipos tildados", () => {
    expect(contarLiquidadosExcluidos(viajes, otros, new Set(["Cantera"]), "2026-12-16", "2026-12-31")).toBe(2);
    expect(contarLiquidadosExcluidos(viajes, otros, new Set(["Viajes", "Materiales"]), "2026-12-16", "2026-12-31")).toBe(2);
  });
  it("respeta el rango de fechas y cuenta todo sin fechas", () => {
    expect(contarLiquidadosExcluidos(viajes, otros, new Set(["Viajes", "Materiales", "Cantera"]), "2026-12-16", "2026-12-31")).toBe(4);
    expect(contarLiquidadosExcluidos(viajes, otros, new Set(["Viajes", "Materiales", "Cantera"]))).toBe(6);
  });
});

describe("textoAccionLiquidacion", () => {
  it("describe exactamente lo que se va a hacer", () => {
    expect(textoAccionLiquidacion(true, false, 222)).toBe("Exportar Excel");
    expect(textoAccionLiquidacion(false, true, 222)).toBe("Marcar 222 remitos como liquidados");
    expect(textoAccionLiquidacion(true, true, 222)).toBe("Exportar Excel y marcar 222 remitos como liquidados");
    expect(textoAccionLiquidacion(false, false, 222)).toBeNull();
  });
  it("no ofrece liquidar si no hay remitos", () => {
    expect(textoAccionLiquidacion(false, true, 0)).toBeNull();
    expect(textoAccionLiquidacion(true, true, 0)).toBe("Exportar Excel");
    expect(textoAccionLiquidacion(false, true, 1)).toBe("Marcar 1 remito como liquidado");
  });
});
