import { describe, it, expect } from "vitest";
import { urlQrAfip, nombreArchivoFactura } from "./facturaPdf";

const base = { fecha: "2026-12-02", cuitEmisor: "30-71457642-5", punto_venta: 2, numero: 1234, total: 1210, doc_numero: "20-12345678-6", cae: "75123456789012" };
const decode = (u: string) => JSON.parse(Buffer.from(u.split("p=")[1], "base64").toString());

describe("PDF de factura de venta", () => {
  it("arma el QR AFIP con CAE para Factura A", () => {
    const q = decode(urlQrAfip({ ...base, tipo: "FA_A" })!);
    expect(q).toMatchObject({ cuit: 30714576425, ptoVta: 2, tipoCmp: 1, nroCmp: 1234, importe: 1210, tipoDocRec: 80, nroDocRec: 20123456786, codAut: 75123456789012, moneda: "PES" });
  });
  it("Factura X no lleva QR", () => {
    expect(urlQrAfip({ ...base, tipo: "FA_X" })).toBeNull();
  });
  it("sin CAE no hay QR", () => {
    expect(urlQrAfip({ ...base, tipo: "FA_B", cae: null })).toBeNull();
  });
  it("nombre de archivo con tipo, número y cliente", () => {
    expect(nombreArchivoFactura("FA_A", 2, 1234, "Constructora Ñandú S.A.")).toBe("FA_A_0002-00001234_Constructora_Nandu_S_A.pdf");
  });
});
