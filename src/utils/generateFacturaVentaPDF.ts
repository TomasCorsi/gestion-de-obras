import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import QRCode from "qrcode";
import logoCalamina from "@/assets/logo-calamina-sur.png";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/utils";
import { esTipoX } from "@/lib/ventas";
import { urlQrAfip, nombreArchivoFactura, numeroComprobante } from "@/lib/facturaPdf";
import { cargarAsociados } from "@/components/contabilidad/VentaRemitosPanel";

const RED: [number, number, number] = [176, 0, 32];
const DARK: [number, number, number] = [15, 15, 15];
const GRAY: [number, number, number] = [110, 110, 110];
const EMPRESA = { nombre: "CALAMINA SUR S.A.", cuit: "30-71457642-5", direccion: "Castex 499 - 6°601 - Canning - Bs. As.", iva: "IVA Responsable Inscripto" };

const TIPO_NOMBRE: Record<string, string> = {
  FA: "FACTURA", NC: "NOTA DE CRÉDITO", ND: "NOTA DE DÉBITO",
};
const COND_IVA: Record<string, string> = {
  RI: "IVA Responsable Inscripto", MT: "Responsable Monotributo", EX: "IVA Exento",
  CF: "Consumidor Final", NR: "No Responsable",
};

async function loadImage(url: string): Promise<{ data: string; w: number; h: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      const ctx = c.getContext("2d"); if (!ctx) return resolve(null);
      ctx.drawImage(img, 0, 0); resolve({ data: c.toDataURL("image/png"), w: img.width, h: img.height });
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function generateFacturaVentaPDF(comprobanteId: string) {
  const sb = supabase as any;
  const { data: c, error } = await sb.from("contab_comprobantes")
    .select("*, tercero:contab_terceros(razon_social,cuit,doc_tipo,doc_numero,condicion_iva,domicilio_fiscal,domicilio)")
    .eq("id", comprobanteId).single();
  if (error) throw error;
  const { data: items, error: e2 } = await sb.from("contab_comprobante_items").select("*").eq("comprobante_id", comprobanteId).order("orden");
  if (e2) throw e2;
  const remitos = await cargarAsociados(comprobanteId).catch(() => []);

  const esX = esTipoX(c.tipo);
  const [pref, letraTipo] = String(c.tipo).split("_");
  const letra = c.letra || letraTipo || "X";
  const mon = (c.moneda ?? "ARS").toUpperCase() === "USD" ? "USD" : "ARS";
  const fmt = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: mon, minimumFractionDigits: 2 }).format(Number(n || 0));
  const t = c.tercero ?? {};
  const razon = c.fiscal_razon_social || t.razon_social || "—";
  const docTipo = c.fiscal_doc_tipo || t.doc_tipo || "CUIT";
  const docNum = c.fiscal_doc_numero || t.doc_numero || t.cuit || "—";
  const condIva = c.fiscal_condicion_iva || t.condicion_iva;
  const domicilio = c.fiscal_domicilio || t.domicilio_fiscal || t.domicilio || "—";

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 12;

  // Encabezado
  doc.setDrawColor(...DARK); doc.setLineWidth(0.4);
  doc.rect(M, M, W - 2 * M, 42);
  doc.line(W / 2, M + 16, W / 2, M + 42);
  // Caja de letra
  doc.setFillColor(255, 255, 255); doc.rect(W / 2 - 9, M, 18, 16, "FD");
  doc.setFont("helvetica", "bold"); doc.setFontSize(24); doc.setTextColor(...DARK);
  doc.text(letra, W / 2, M + 10.5, { align: "center" });
  doc.setFontSize(6); doc.setFont("helvetica", "normal");
  const codAfip: Record<string, string> = { FA_A: "01", ND_A: "02", NC_A: "03", FA_B: "06", ND_B: "07", NC_B: "08", FA_C: "11", ND_C: "12", NC_C: "13" };
  if (codAfip[c.tipo]) doc.text(`COD. ${codAfip[c.tipo]}`, W / 2, M + 14.5, { align: "center" });

  const logo = await loadImage(logoCalamina);
  if (logo) { const h = 14; doc.addImage(logo.data, "PNG", M + 4, M + 3, (logo.w / logo.h) * h, h); }
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...RED);
  doc.text(EMPRESA.nombre, M + 4, M + 24);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...DARK);
  doc.text(EMPRESA.direccion, M + 4, M + 29);
  doc.text(EMPRESA.iva, M + 4, M + 33);
  doc.text(`CUIT: ${EMPRESA.cuit}`, M + 4, M + 37);

  const rx = W / 2 + 13;
  doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(...RED);
  doc.text(TIPO_NOMBRE[pref] ?? "COMPROBANTE", rx, M + 8);
  doc.setTextColor(...DARK); doc.setFontSize(10);
  doc.text(`Nº ${numeroComprobante(c.punto_venta, c.numero)}`, rx, M + 24);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  doc.text(`Fecha de emisión: ${formatDate(c.fecha)}`, rx, M + 30);
  if (c.referencia_cliente) doc.text(`Ref. cliente: ${c.referencia_cliente}`, rx, M + 35);
  if (esX) { doc.setFontSize(7); doc.setTextColor(...GRAY); doc.text("Documento no válido como factura", rx, M + 40); }

  // Cliente
  let y = M + 46;
  doc.setTextColor(...DARK); doc.rect(M, y, W - 2 * M, 24);
  doc.setFontSize(9);
  const row = (label: string, val: string, x: number, yy: number) => {
    doc.setFont("helvetica", "bold"); doc.text(label, x, yy);
    const lw = doc.getTextWidth(label);
    doc.setFont("helvetica", "normal"); doc.text(doc.splitTextToSize(val, W / 2 - 12 - lw)[0] ?? "", x + lw + 2, yy);
  };
  row("Cliente:", razon, M + 3, y + 6);
  row(`${docTipo}:`, docNum, W / 2 + 3, y + 6);
  row("Domicilio:", domicilio, M + 3, y + 12);
  row("Cond. IVA:", condIva ? (COND_IVA[condIva] ?? String(condIva).replace(/_/g, " ")) : "—", W / 2 + 3, y + 12);
  const cond = c.condicion_venta === "plazo" ? `A plazo${c.plazo_dias ? ` (${c.plazo_dias} días)` : ""}` : c.condicion_venta === "contado" ? "Contado" : "—";
  row("Condición de venta:", cond, M + 3, y + 18);
  row("Vencimiento:", c.fecha_vto ? formatDate(c.fecha_vto) : "—", W / 2 + 3, y + 18);
  y += 28;

  if (remitos.length) {
    doc.setFontSize(8); doc.setFont("helvetica", "bold"); doc.text("Remitos asociados:", M, y);
    doc.setFont("helvetica", "normal");
    const txt = remitos.map((r) => `${r.numero || "s/n"} (${formatDate(r.fecha)})`).join(", ");
    const lines = doc.splitTextToSize(txt, W - 2 * M - 30);
    doc.text(lines, M + 28, y);
    y += 4 * lines.length + 2;
  }

  // Renglones
  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M },
    head: [esX ? ["Descripción", "Cantidad", "P. unitario", "Subtotal"] : ["Descripción", "Cantidad", "P. unitario", "IVA %", "Subtotal"]],
    body: (items ?? []).map((i: any) => {
      const r = [i.descripcion, Number(i.cantidad).toLocaleString("es-AR", { maximumFractionDigits: 3 }), fmt(i.precio_unit)];
      if (!esX) r.push(`${Number(i.alicuota_iva ?? 0).toLocaleString("es-AR")}%`);
      r.push(fmt(i.neto));
      return r;
    }),
    styles: { fontSize: 8.5, cellPadding: 2, textColor: DARK },
    headStyles: { fillColor: RED, textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [246, 246, 246] },
    columnStyles: esX
      ? { 1: { halign: "right", cellWidth: 22 }, 2: { halign: "right", cellWidth: 32 }, 3: { halign: "right", cellWidth: 32 } }
      : { 1: { halign: "right", cellWidth: 20 }, 2: { halign: "right", cellWidth: 30 }, 3: { halign: "right", cellWidth: 16 }, 4: { halign: "right", cellWidth: 30 } },
  });
  y = (doc as any).lastAutoTable.finalY + 6;

  // Totales
  const neto = +c.neto_21 + +c.neto_105 + +c.neto_27 + +c.neto_0;
  const tot: [string, number][] = esX
    ? [["Subtotal", neto + +c.exento + +c.no_gravado]]
    : ([
        ["Neto gravado", neto], ["No gravado", +c.no_gravado], ["Exento", +c.exento],
        ["IVA 21%", +c.iva_21], ["IVA 10,5%", +c.iva_105], ["IVA 27%", +c.iva_27],
        ["Percepción IIBB", +c.perc_iibb], ["Percepción IVA", +c.perc_iva], ["Otras percepciones", +c.perc_otras],
      ] as [string, number][]).filter(([l, v]) => l === "Neto gravado" || Math.abs(v) > 0.004);
  const needed = 6 * tot.length + 14 + 30;
  if (y + needed > H - M) { doc.addPage(); y = M + 6; }
  const tx = W - M - 80;
  doc.setFontSize(9);
  tot.forEach(([l, v]) => {
    doc.setFont("helvetica", "normal"); doc.text(l, tx, y);
    doc.text(fmt(v), W - M, y, { align: "right" }); y += 5.5;
  });
  doc.setFillColor(...RED); doc.rect(tx - 3, y - 3, 83, 9, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
  doc.text("TOTAL", tx, y + 3); doc.text(fmt(c.total), W - M - 1, y + 3, { align: "right" });
  doc.setTextColor(...DARK);
  if (mon === "USD" && c.cotizacion) { doc.setFontSize(8); doc.setFont("helvetica", "normal"); doc.text(`Cotización: ${c.cotizacion}`, tx, y + 11); }

  if (c.observaciones) {
    doc.setFontSize(8); doc.setFont("helvetica", "bold"); doc.text("Observaciones:", M, y - 5 * tot.length + 2);
    doc.setFont("helvetica", "normal");
    doc.text(doc.splitTextToSize(c.observaciones, tx - M - 10), M, y - 5 * tot.length + 6);
  }

  // Pie: CAE + QR
  const pieY = H - M - 26;
  doc.setDrawColor(200, 200, 200); doc.line(M, pieY - 3, W - M, pieY - 3);
  const qr = urlQrAfip({ fecha: c.fecha, cuitEmisor: EMPRESA.cuit, tipo: c.tipo, punto_venta: c.punto_venta, numero: c.numero,
    total: c.total, moneda: c.moneda, cotizacion: c.cotizacion, doc_tipo: docTipo, doc_numero: docNum, cae: c.cae });
  if (qr) {
    const img = await QRCode.toDataURL(qr, { margin: 0, width: 240 });
    doc.addImage(img, "PNG", M, pieY, 24, 24);
    doc.setFontSize(9); doc.setFont("helvetica", "bold");
    doc.text(`CAE Nº: ${c.cae}`, W - M, pieY + 8, { align: "right" });
    doc.text(`Vto. CAE: ${c.cae_vto ? formatDate(c.cae_vto) : "—"}`, W - M, pieY + 14, { align: "right" });
    doc.setFont("helvetica", "italic"); doc.setFontSize(8); doc.text("Comprobante autorizado", M + 28, pieY + 12);
  } else if (esX) {
    doc.setFont("helvetica", "italic"); doc.setFontSize(8); doc.setTextColor(...GRAY);
    doc.text("Documento no válido como factura", M, pieY + 10);
  } else {
    doc.setFont("helvetica", "italic"); doc.setFontSize(8); doc.setTextColor(...GRAY);
    doc.text("Comprobante sin CAE cargado", M, pieY + 10);
  }

  if (c.estado === "anulado") {
    const n = doc.getNumberOfPages();
    for (let p = 1; p <= n; p++) {
      doc.setPage(p);
      doc.saveGraphicsState(); (doc as any).setGState(new (doc as any).GState({ opacity: 0.18 }));
      doc.setTextColor(...RED); doc.setFont("helvetica", "bold"); doc.setFontSize(90);
      doc.text("ANULADO", W / 2, H / 2, { align: "center", angle: 35 });
      doc.restoreGraphicsState();
    }
  }

  doc.save(nombreArchivoFactura(c.tipo, c.punto_venta, c.numero, razon));
}
