import type { RenglonRemito } from "@/lib/remitosResumen";
import { importesCantera } from "@/lib/remitosCantera";

export const COLUMNAS_DETALLE_CANTERA = [
  "Fecha",
  "N° Remito",
  "Cliente",
  "Desde",
  "Hasta / Obra",
  "Sector de obra",
  "Material",
  "Viajes",
  "M³",
  "Precio material ($/m³)",
  "Precio flete ($/m³)",
  "Precio total ($/m³)",
  "Importe material",
  "Importe flete",
  "Importe total",
  "Transporte",
  "Vehículo / Patente",
  "Chofer",
  "Forma de pago",
  "Observaciones",
] as const;

export type CeldaDetalleCantera = string | number;

const numero = (valor: unknown) => {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
};

const texto = (r: RenglonRemito, campo: string) => String(r.extra?.[campo] ?? "");

function importes(r: RenglonRemito) {
  return importesCantera({
    cantidad: r.cantidad,
    precio_material: numero(r.extra?.["Precio material"]),
    precio_flete: numero(r.extra?.["Precio flete"]),
  });
}

export function filaDetalleCantera(r: RenglonRemito, fechaFormateada: string): CeldaDetalleCantera[] {
  const precioMaterial = numero(r.extra?.["Precio material"]);
  const precioFlete = numero(r.extra?.["Precio flete"]);
  const imp = importes(r);
  return [
    fechaFormateada,
    r.numero,
    r.cliente,
    texto(r, "Desde"),
    texto(r, "Hasta") || r.obra,
    texto(r, "Sector de obra"),
    r.detalle,
    r.viajes || 0,
    r.cantidad,
    precioMaterial,
    precioFlete,
    precioMaterial + precioFlete,
    imp.material,
    imp.flete,
    imp.total,
    texto(r, "Transporte"),
    texto(r, "Vehículo / Patente"),
    texto(r, "Chofer"),
    texto(r, "Forma de pago"),
    texto(r, "Observaciones"),
  ];
}

export function totalesDetalleCantera(rows: RenglonRemito[]) {
  return rows.reduce(
    (totales, r) => {
      const imp = importes(r);
      totales.viajes += r.viajes || 0;
      totales.m3 += r.cantidad;
      totales.material += imp.material;
      totales.flete += imp.flete;
      totales.total += imp.total;
      return totales;
    },
    { viajes: 0, m3: 0, material: 0, flete: 0, total: 0 },
  );
}

export function filaTotalDetalleCantera(rows: RenglonRemito[]): CeldaDetalleCantera[] {
  const totales = totalesDetalleCantera(rows);
  const fila: CeldaDetalleCantera[] = Array(COLUMNAS_DETALLE_CANTERA.length).fill("");
  fila[0] = "TOTAL";
  fila[7] = totales.viajes;
  fila[8] = totales.m3;
  fila[12] = totales.material;
  fila[13] = totales.flete;
  fila[14] = totales.total;
  return fila;
}
