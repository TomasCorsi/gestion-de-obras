import { describe, it, expect } from "vitest";
import { clientesDeViaje } from "./LiquidacionClienteDialog";

describe("clientesDeViaje", () => {
  it("incluye cliente, destino y cantera sin repetir", () => {
    expect(clientesDeViaje({ cliente: "A", cliente_destino: "A", cliente_cantera: "B" })).toEqual(["A", "B"]);
  });
  it("encuentra un viaje solo con cliente cantera", () => {
    expect(clientesDeViaje({ cliente: null, cliente_destino: null, cliente_cantera: "JUAN MONTALVO" })).toEqual(["JUAN MONTALVO"]);
  });
});
