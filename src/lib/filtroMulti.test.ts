import { describe, it, expect } from "vitest";
import { listaFiltro, pasaFiltro, unirFiltro } from "./filtroMulti";

describe("filtroMulti", () => {
  it("sin filtro deja pasar todo", () => expect(pasaFiltro("", "a")).toBe(true));
  it("permite elegir varios valores", () => {
    const f = unirFiltro(["a", "b"]);
    expect(pasaFiltro(f, "b")).toBe(true);
    expect(pasaFiltro(f, "c")).toBe(false);
    expect(listaFiltro(f)).toEqual(["a", "b"]);
  });
  it("coincide con cualquiera de los valores del remito (origen u destino)", () => expect(pasaFiltro("x", "y", "x")).toBe(true));
});
