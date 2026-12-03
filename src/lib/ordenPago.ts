// Cálculos de la Orden de Pago (compartidos por formulario, planilla e informe).

export interface Retenciones { iibb: number; ganancias: number; iva: number }
export interface ValorOP { importe_moneda: number; moneda: "ARS" | "USD"; cotizacion: number }

const r2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100;

export const totalRetenciones = (r: Retenciones) => r2(r.iibb) + r2(r.ganancias) + r2(r.iva);

/** Neto a pagar = total a cancelar − retenciones. */
export const netoAPagar = (total: number, r: Retenciones) => r2(r2(total) - totalRetenciones(r));

export const importeValor = (v: ValorOP) => r2(v.importe_moneda * (v.moneda === "ARS" ? 1 : v.cotizacion));
export const totalValores = (vs: ValorOP[]) => r2(vs.reduce((s, v) => s + importeValor(v), 0));

/** Error de una aplicación a factura, o null si es válida. */
export function errorAplicacion(importe: number, saldo: number): string | null {
  if (!(importe > 0)) return "El importe a cancelar debe ser mayor a cero";
  if (r2(importe) > r2(saldo) + 0.009) return "El importe supera el saldo de la factura";
  return null;
}

/** Error general de la O.P., o null si se puede guardar. */
export function errorOrdenPago(total: number, r: Retenciones, valores: ValorOP[]): string | null {
  if (!(total > 0)) return "No hay nada a cancelar";
  if ([r.iibb, r.ganancias, r.iva].some((x) => x < 0)) return "Las retenciones no pueden ser negativas";
  const neto = netoAPagar(total, r);
  if (neto < 0) return "Las retenciones superan el total";
  if (valores.length === 0 && neto > 0) return "Cargá con qué se paga";
  if (Math.abs(totalValores(valores) - neto) > 0.01) return "Los valores no coinciden con el neto a pagar";
  return null;
}

/** Clave de agrupación para la Planilla Diaria de Egresos. */
export function grupoValor(v: { medio: string; cheque_origen?: string | null; cuenta?: { nombre?: string } | null }): string {
  if (v.medio === "efectivo") return "Efectivo";
  if (v.cheque_origen === "tercero") return "Cheques de terceros entregados";
  if (v.cheque_origen === "propio" || v.medio === "cheque" || v.medio === "echeck") return "Cheques propios";
  return v.cuenta?.nombre ?? "Banco";
}
