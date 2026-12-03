import { describe, it, expect } from "vitest";
import { netoAPagar, errorAplicacion, errorOrdenPago, grupoValor, totalValores } from "./ordenPago";

const sinRet = { iibb: 0, ganancias: 0, iva: 0 };

describe("orden de pago", () => {
  it("neto = total menos retenciones", () => {
    expect(netoAPagar(100000, { iibb: 2500, ganancias: 2000, iva: 0 })).toBe(95500);
  });
  it("no permite cancelar más que el saldo de la factura", () => {
    expect(errorAplicacion(1500, 1000)).not.toBeNull();
    expect(errorAplicacion(1000, 1000)).toBeNull();
    expect(errorAplicacion(0, 1000)).not.toBeNull();
  });
  it("los valores deben igualar el neto", () => {
    const r = { iibb: 1000, ganancias: 0, iva: 0 };
    expect(errorOrdenPago(10000, r, [{ importe_moneda: 9000, moneda: "ARS", cotizacion: 1 }])).toBeNull();
    expect(errorOrdenPago(10000, r, [{ importe_moneda: 10000, moneda: "ARS", cotizacion: 1 }])).not.toBeNull();
  });
  it("valores en dólares se pasan a pesos con la cotización", () => {
    expect(totalValores([{ importe_moneda: 10, moneda: "USD", cotizacion: 1000 }, { importe_moneda: 500, moneda: "ARS", cotizacion: 1 }])).toBe(10500);
  });
  it("retenciones mayores al total no se aceptan", () => {
    expect(errorOrdenPago(1000, { ...sinRet, iva: 2000 }, [])).not.toBeNull();
  });
  it("agrupa valores para la planilla diaria", () => {
    expect(grupoValor({ medio: "efectivo" })).toBe("Efectivo");
    expect(grupoValor({ medio: "cheque", cheque_origen: "tercero" })).toBe("Cheques de terceros entregados");
    expect(grupoValor({ medio: "transferencia", cuenta: { nombre: "Banco Galicia" } })).toBe("Banco Galicia");
  });
});
