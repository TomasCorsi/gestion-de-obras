import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { RemitoTipo } from "@/lib/ventas";

/** Remitos asociados a una factura de venta: id del remito → número de factura (o "Facturado"). */
export const useRemitosFacturados = (tipo: RemitoTipo) =>
  useQuery({
    queryKey: ["remitos_facturados", tipo],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("contab_cbte_remitos")
        .select("remito_id, cbte:contab_comprobantes(tipo,punto_venta,numero)").eq("remito_tipo", tipo);
      if (error) throw error;
      const m = new Map<string, string>();
      (data ?? []).forEach((r: any) => m.set(r.remito_id, r.cbte
        ? `${String(r.cbte.tipo).replace("_", " ")} ${String(r.cbte.punto_venta).padStart(4, "0")}-${String(r.cbte.numero).padStart(8, "0")}`
        : "Facturado"));
      return m;
    },
  });

export type EstadoFactura = "" | "facturado" | "sin_facturar";
export const pasaFiltroFactura = (m: Map<string, string> | undefined, id: string, f: EstadoFactura) =>
  !f || (f === "facturado" ? !!m?.has(id) : !m?.has(id));
