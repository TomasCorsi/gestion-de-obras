import { describe, expect, it } from "vitest";
import { importesCantera } from "./remitosCantera";

describe("importesCantera", () => {
  it("cobra material por m³", () => {
    expect(importesCantera({ cantidad: 30, precio_material: 5000, precio_flete: 0 }).material).toBe(150000);
  });
  it("cobra flete por m³", () => {
    expect(importesCantera({ cantidad: 30, precio_material: 5000, precio_flete: 2000 }).flete).toBe(60000);
  });
  it("total = material + flete", () => {
    expect(importesCantera({ cantidad: 28, precio_material: 5000, precio_flete: 1500 }).total).toBe(28 * 6500);
  });
});

import { modoTransporteCantera } from "./remitosCantera";
describe("modoTransporteCantera", () => {
  it("Calamina Sur es camión propio", () => expect(modoTransporteCantera("Calamina Sur")).toBe("propio"));
  it("otro transporte es tercero", () => expect(modoTransporteCantera("japones")).toBe("tercero"));
  it("sin transporte lo retira el cliente", () => expect(modoTransporteCantera("")).toBe("cliente"));
});
