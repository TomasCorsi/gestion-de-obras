import { supabase } from "@/integrations/supabase/client";
import type { RemitoWithRelations } from "@/hooks/useRemitos";
import type { RemitoItem } from "@/hooks/useRemitoItems";
import type { RenglonRemito } from "@/lib/remitosResumen";
import { nombreTransporteMaterial } from "@/lib/remitoMaterialTransporte";
import { importesCantera, nombreTransporteCantera } from "@/lib/remitosCantera";

const sb = supabase as any;
type Row = Record<string, any>;

async function all(table: string, select: string, order = "id"): Promise<Row[]> {
  const out: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select(select).order(order).range(from, from + 999);
    if (error) throw error;
    out.push(...(data || []));
    if (!data || data.length < 1000) return out;
  }
}

const MOV: Record<string, string> = { ingreso_proveedor: "Ingreso de proveedor", traslado_obra: "Traslado entre obras", salida: "Salida / Otro" };

/** Trae remitos de materiales, máquinas y cantera normalizados como renglones. */
export async function fetchRenglonesOtros(opciones: { detalleCantera?: boolean } = {}): Promise<RenglonRemito[]> {
  const [obras, clientes, maqs, provs, cat, mats, matItems, maqRem, cant, personal] = await Promise.all([
    all("obras", "id,nombre,numero,cliente_id"),
    all("clientes", "id,nombre"),
    all("maquinarias", "id,codigo,nombre,patente"),
    all("proveedores", "id,nombre"),
    all("materiales_catalogo", "id,nombre"),
    all("remitos_materiales", "*"),
    all("remito_material_items", "*"),
    all("remitos_maquinas", "*, remito_maquina_items(*)"),
    all("remitos_cantera", "*"),
    opciones.detalleCantera ? all("personal_selector", "id,nombre,apellido") : Promise.resolve([]),
  ]);
  const by = (rs: Row[]) => Object.fromEntries(rs.map((r) => [r.id, r]));
  const O = by(obras), C = by(clientes), M = by(maqs), P = by(provs), CAT = by(cat), PER = by(personal);
  const origen = (Object.values(O) as Row[]).find((o) => o.nombre === "Cantera San Vicente");
  const origenCantera = origen?.numero ? `${origen.numero} - ${origen.nombre}` : "Cantera San Vicente";
  const obraLbl = (id?: string) => (id && O[id] ? O[id].nombre : "");
  const out: RenglonRemito[] = [];

  const itemsPor: Record<string, Row[]> = {};
  matItems.forEach((i) => (itemsPor[i.remito_id] ||= []).push(i));
  for (const r of mats) {
    const its = itemsPor[r.id]?.length ? [...itemsPor[r.id]].sort((a, b) => a.orden - b.orden) : [{ material_id: null, cantidad: r.cantidad, unidad: r.unidad, precio_unitario: r.precio_unitario, _legacy: r.material }];
    const obra = O[r.obra_destino_id];
    for (const i of its) {
      const cant = Number(i.cantidad) || 0, pu = Number(i.precio_unitario) || 0;
      out.push({
        seccion: "Materiales", remitoId: r.id, liquidado: !!r.liquidado, fecha: r.fecha, numero: r.numero_remito || "",
        cliente: obra?.cliente_id ? C[obra.cliente_id]?.nombre || "" : "",
        obra: obraLbl(r.obra_destino_id), detalle: CAT[i.material_id]?.nombre || i._legacy || "",
        cantidad: cant, unidad: i.unidad || "", precioUnitario: pu, importe: cant * pu,
        extra: { Movimiento: MOV[r.movimiento] || r.movimiento || "", Proveedor: P[r.proveedor_id]?.nombre || "", "Obra origen": obraLbl(r.obra_origen_id), "Sector de obra": r.sector_obra || "", Transporte: nombreTransporteMaterial(r, M[r.camion_id] ? [M[r.camion_id].codigo, M[r.camion_id].nombre].filter(Boolean).join(" - ") : undefined), Observaciones: r.observaciones || "" },
      });
    }
  }
  for (const r of maqRem) {
    const its = r.remito_maquina_items?.length ? [...r.remito_maquina_items].sort((a: Row, b: Row) => a.orden - b.orden) : [r];
    const obra = O[r.obra_id];
    const cliente = (r.cliente_id && C[r.cliente_id]?.nombre) || (obra?.cliente_id && C[obra.cliente_id]?.nombre) || "";
    for (const i of its) {
      const m = M[i.maquinaria_id];
      const cant = Number(i.cantidad) || 0, pu = Number(i.precio_unitario) || 0;
      out.push({
        seccion: "Máquinas", remitoId: r.id, liquidado: !!r.liquidado, fecha: r.fecha, numero: r.numero_remito || "", cliente, obra: obraLbl(r.obra_id),
        detalle: m ? [m.codigo, m.nombre].filter(Boolean).join(" - ") : "",
        cantidad: cant, unidad: i.unidad === "HORA" ? "Horas" : "Días", precioUnitario: pu, importe: cant * pu,
        extra: { Patente: m?.patente || "", Operador: i.operador || "", Observaciones: r.observaciones || "" },
      });
    }
  }
  for (const r of cant) {
    const obra = O[r.obra_destino_id];
    const imp = importesCantera(r);
    const maquina = M[r.camion_id];
    const camion = maquina ? [maquina.codigo, maquina.nombre].filter(Boolean).join(" - ") : undefined;
    const chofer = PER[r.chofer_id];
    const destino = obraLbl(r.obra_destino_id) || r.hasta || "";
    out.push({
      seccion: "Cantera", remitoId: r.id, liquidado: !!r.liquidado, fecha: r.fecha, numero: r.numero_remito || "",
      cliente: (r.cliente_id && C[r.cliente_id]?.nombre) || (obra?.cliente_id && C[obra.cliente_id]?.nombre) || "",
      obra: destino, detalle: CAT[r.material_id]?.nombre || "",
      cantidad: Number(r.cantidad) || 0, unidad: "M3", precioUnitario: (Number(r.precio_material) || 0) + (Number(r.precio_flete) || 0), importe: imp.total,
      viajes: r.cantidad_viajes || undefined,
      extra: {
        "Precio material": Number(r.precio_material) || 0,
        "Precio flete": Number(r.precio_flete) || 0,
        "Importe material": imp.material,
        "Importe flete": imp.flete,
        "Sector de obra": r.sector_obra || "",
        Transporte: nombreTransporteCantera(r, camion),
        Observaciones: r.observaciones || "",
        ...(opciones.detalleCantera ? {
          Desde: origenCantera,
          Hasta: destino,
          "Vehículo / Patente": r.transporte === "propio"
            ? [camion, maquina?.patente].filter(Boolean).join(" · ")
            : r.patente_tercero || "",
          Chofer: chofer ? `${chofer.apellido || ""} ${chofer.nombre || ""}`.trim() : "",
          "Forma de pago": r.forma_pago || "",
        } : {}),
      },
    });
  }
  return out;
}

/** Normaliza remitos de viajes (con sus ítems adicionales). */
export function renglonesViajes(remitos: RemitoWithRelations[], itemsMap: Record<string, RemitoItem[]>): RenglonRemito[] {
  const out: RenglonRemito[] = [];
  for (const r of remitos) {
    const base = {
      seccion: "Viajes" as const, remitoId: r.id, liquidado: !!r.liquidado, fecha: r.fecha, numero: r.remito_tercero || r.remito_local || r.numero || "",
      cliente: r.cliente || r.cliente_destino || "", obra: r.obra?.nombre || r.hasta || "",
    };
    const extra = { Desde: r.desde || "", Hasta: r.hasta || "", "Sector de obra": (r as any).sector_obra || "", Transporte: r.tipo_transporte || "", Patente: r.maquinaria?.patente || r.patente_tercero || "", "Cliente destino": r.cliente_destino || "", "Forma de pago": r.forma_pago || "" };
    out.push({ ...base, detalle: r.tipo_material || r.material || "", cantidad: r.cantidad || 0, unidad: r.unidad || "", precioUnitario: r.precio_unitario || 0, importe: r.precio_total || 0, viajes: r.cantidad_viajes || 1, extra });
    for (const it of itemsMap[r.id] || []) {
      out.push({ ...base, detalle: it.concepto, cantidad: it.cantidad, unidad: it.unidad, precioUnitario: it.precio_unitario, importe: it.precio_total, viajes: 0, extra });
    }
  }
  return out;
}
