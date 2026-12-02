// Helpers puros para el PDF de comprobantes de venta (QR AFIP y nombre de archivo).
import { esTipoX } from "@/lib/ventas";

/** Códigos de comprobante AFIP (RG 4291) por tipo interno. */
export const AFIP_CBTE_CODIGO: Record<string, number> = {
  FA_A: 1, ND_A: 2, NC_A: 3, FA_B: 6, ND_B: 7, NC_B: 8, FA_C: 11, ND_C: 12, NC_C: 13,
};

const soloDigitos = (s: string | null | undefined) => String(s ?? "").replace(/\D/g, "");

export interface DatosQr {
  fecha: string; cuitEmisor: string; tipo: string; punto_venta: number; numero: number;
  total: number; moneda?: string | null; cotizacion?: number | null;
  doc_tipo?: string | null; doc_numero?: string | null; cae?: string | null;
}

/** URL del QR AFIP; null para comprobantes X, sin CAE o sin código AFIP. */
export function urlQrAfip(d: DatosQr): string | null {
  const codigo = AFIP_CBTE_CODIGO[d.tipo];
  const cae = soloDigitos(d.cae);
  if (esTipoX(d.tipo) || !codigo || !cae) return null;
  const nroDoc = soloDigitos(d.doc_numero);
  const tipoDoc = (d.doc_tipo ?? "").toUpperCase() === "DNI" ? 96 : nroDoc.length === 11 ? 80 : 99;
  const payload = {
    ver: 1, fecha: d.fecha, cuit: Number(soloDigitos(d.cuitEmisor)), ptoVta: d.punto_venta,
    tipoCmp: codigo, nroCmp: d.numero, importe: +Number(d.total || 0).toFixed(2),
    moneda: (d.moneda ?? "ARS").toUpperCase() === "USD" ? "DOL" : "PES", ctz: Number(d.cotizacion || 1),
    tipoDocRec: tipoDoc, nroDocRec: Number(nroDoc || 0), tipoCodAut: "E", codAut: Number(cae),
  };
  const b64 = typeof btoa === "function" ? btoa(JSON.stringify(payload)) : Buffer.from(JSON.stringify(payload)).toString("base64");
  return `https://www.afip.gob.ar/fe/qr/?p=${b64}`;
}

export const numeroComprobante = (pv: number, nro: number) =>
  `${String(pv).padStart(4, "0")}-${String(nro).padStart(8, "0")}`;

/** Ej.: FA_A_0002-00001234_Cliente_SA.pdf */
export function nombreArchivoFactura(tipo: string, pv: number, nro: number, cliente?: string | null) {
  const cli = String(cliente ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  return `${tipo}_${numeroComprobante(pv, nro)}${cli ? `_${cli}` : ""}.pdf`;
}
