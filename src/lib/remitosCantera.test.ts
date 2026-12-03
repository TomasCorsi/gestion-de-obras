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
