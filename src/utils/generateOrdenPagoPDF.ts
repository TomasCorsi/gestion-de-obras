import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const RED: [number, number, number] = [176, 0, 32];
const EMPRESA = { nombre: "CALAMINA SUR S.A.", cuit: "30-71457642-5", direccion: "Castex 499 - 6°601 - Canning - Bs. As." };
const fmt = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(Number(n || 0));
const fd = (s?: string | null) => { if (!s) return ""; const [y, m, d] = s.slice(0, 10).split("-"); return `${d}/${m}/${y}`; };
const cb = (c: any) => c ? `${c.tipo} ${String(c.punto_venta ?? 0).padStart(5, "0")}-${String(c.numero ?? 0).padStart(8, "0")}` : "";

function encabezado(doc: jsPDF, titulo: string, sub: string) {
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 4, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text(EMPRESA.nombre, 14, 16);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.text(`CUIT ${EMPRESA.cuit} · ${EMPRESA.direccion}`, 14, 21);
  doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.text(titulo, 196, 16, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.text(sub, 196, 21, { align: "right" });
  doc.setDrawColor(200); doc.line(14, 25, 196, 25);
}

export async function generateOrdenPagoPDF(p: any) {
  const doc = new jsPDF();
  encabezado(doc, `ORDEN DE PAGO N° ${p.numero_op ?? ""}`, `Fecha: ${fd(p.fecha)}`);
  doc.setFontSize(10);
  doc.text(`Proveedor: ${p.tercero?.razon_social ?? p.concepto ?? "—"}`, 14, 33);
  if (p.tercero?.cuit) doc.text(`CUIT: ${p.tercero.cuit}`, 14, 38);
  if (p.tercero?.domicilio) doc.text(`Domicilio: ${p.tercero.domicilio}`, 80, 38);
  let y = 44;
  const debe = p.tipo_op === "comun"
    ? [[p.cuenta_debe ? `${p.cuenta_debe.codigo} ${p.cuenta_debe.nombre}` : "Pago", p.concepto ?? "", "", fmt(p.monto)]]
    : (p.aplicaciones ?? []).map((a: any) => [cb(a.comprobante), fd(a.comprobante?.fecha), fmt(a.comprobante?.total), fmt(a.importe)]);
  autoTable(doc, { startY: y, head: [p.tipo_op === "comun" ? ["Cuenta", "Concepto", "", "Importe"] : ["Comprobante cancelado", "Fecha", "Total", "Importe cancelado"]], body: debe,
    headStyles: { fillColor: RED }, styles: { fontSize: 9 }, columnStyles: { 2: { halign: "right" }, 3: { halign: "right" } } });
  y = (doc as any).lastAutoTable.finalY + 6;
  const lab = (v: any) => v.cheque_origen === "tercero" ? "Cheque de terceros" : v.cheque_origen === "propio" ? (v.medio === "echeck" ? "E-cheq propio" : "Cheque propio") : v.medio === "efectivo" ? "Efectivo" : "Transferencia";
  autoTable(doc, { startY: y, head: [["Valor", "Cuenta", "N° / Banco", "Vencimiento", "Importe"]],
    body: (p.valores ?? []).sort((a: any, b: any) => a.orden - b.orden).map((v: any) => [lab(v) + (v.moneda === "USD" ? ` (US$ ${v.importe_moneda} x ${v.cotizacion})` : ""), v.cuenta?.nombre ?? "", [v.cheque_numero, v.cheque_banco, v.referencia].filter(Boolean).join(" · "), fd(v.cheque_fecha_pago), fmt(v.importe)]),
    headStyles: { fillColor: [60, 60, 60] }, styles: { fontSize: 9 }, columnStyles: { 4: { halign: "right" } } });
  y = (doc as any).lastAutoTable.finalY + 6;
  const neto = Number(p.monto) - Number(p.ret_iibb || 0) - Number(p.ret_ganancias || 0) - Number(p.ret_iva || 0);
  const tot: [string, number][] = [["Total comprobantes", Number(p.monto)], ["Ret. IIBB", Number(p.ret_iibb || 0)], ["Ret. Ganancias", Number(p.ret_ganancias || 0)], ["Ret. IVA", Number(p.ret_iva || 0)]];
  doc.setFontSize(10);
  tot.forEach(([l, n]) => { doc.text(l, 140, y); doc.text(fmt(n), 196, y, { align: "right" }); y += 5; });
  doc.setFont("helvetica", "bold"); doc.text("Neto a pagar", 140, y + 1); doc.text(fmt(neto), 196, y + 1, { align: "right" }); doc.setFont("helvetica", "normal");
  if (p.observaciones) { doc.setFontSize(9); doc.text(doc.splitTextToSize(`Observaciones: ${p.observaciones}`, 110), 14, y - 15); }
  const fy = Math.max(y + 30, 250);
  doc.line(20, fy, 80, fy); doc.line(130, fy, 190, fy);
  doc.setFontSize(9); doc.text("Autorizó", 50, fy + 5, { align: "center" }); doc.text("Recibí conforme (firma y aclaración)", 160, fy + 5, { align: "center" });
  doc.save(`OP_${p.numero_op ?? ""}_${(p.tercero?.razon_social ?? "pago").replace(/[^\w]+/g, "_")}.pdf`);
}

export function generatePlanillaEgresosPDF(desde: string, hasta: string, grupos: { grupo: string; filas: (string | number)[][] }[], retenciones: number) {
  const doc = new jsPDF();
  encabezado(doc, "PLANILLA DIARIA DE EGRESOS", desde === hasta ? fd(desde) : `${fd(desde)} al ${fd(hasta)}`);
  let y = 30; let total = 0;
  grupos.forEach((g) => {
    const sub = g.filas.reduce((s, f) => s + Number(f[4]), 0); total += sub;
    autoTable(doc, { startY: y, head: [[g.grupo, "", "", "", fmt(sub)]], body: g.filas.map((f) => [f[0], `O.P. ${f[1]}`, f[2], f[3], fmt(Number(f[4]))]),
      headStyles: { fillColor: RED }, styles: { fontSize: 8 }, columnStyles: { 4: { halign: "right" } } });
    y = (doc as any).lastAutoTable.finalY + 4;
  });
  doc.setFontSize(10); doc.text(`Retenciones practicadas: ${fmt(retenciones)}`, 14, y + 4);
  doc.setFont("helvetica", "bold"); doc.text(`Total egresado: ${fmt(total)}`, 196, y + 4, { align: "right" });
  doc.save(`planilla_egresos_${desde}_${hasta}.pdf`);
}
