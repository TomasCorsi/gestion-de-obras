import { toast } from "sonner";

/** Carga el generador bajo demanda y avisa si falla. */
export async function descargarFacturaPdf(id: string) {
  const t = toast.loading("Generando PDF…");
  try {
    const { generateFacturaVentaPDF } = await import("./generateFacturaVentaPDF");
    await generateFacturaVentaPDF(id);
    toast.success("PDF descargado", { id: t });
  } catch (e) {
    console.error(e);
    toast.error("No se pudo generar el PDF", { id: t });
  }
}
