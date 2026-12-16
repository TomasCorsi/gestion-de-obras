import { describe, expect, it } from "vitest";
import type { RenglonRemito } from "@/lib/remitosResumen";
import {
  COLUMNAS_DETALLE_CANTERA,
  filaDetalleCantera,
  filaTotalDetalleCantera,
  totalesDetalleCantera,
} from "@/lib/liquidacionCanteraExcel";

function remito(overrides: Partial<RenglonRemito>): RenglonRemito {
  return {
    seccion: "Cantera",
    remitoId: "1",
    fecha: "2026-12-01",
    numero: "100",
    cliente: "Cliente",
    obra: "Obra",
    detalle: "Tosca",
    cantidad: 30,
    unidad: "M3",
    precioUnitario: 7000,
    importe: 210000,
    viajes: 2,
    extra: {
      Desde: "101 - Cantera San Vicente",
      Hasta: "Obra",
      "Precio material": 5000,
      "Precio flete": 2000,
      Transporte: "Camión propio (ABC)",
      "Vehículo / Patente": "ABC · AA123BB",
      Chofer: "Pérez Juan",
      "Forma de pago": "Cuenta corriente",
      Observaciones: "",
    },
    ...overrides,
  };
}

describe("detalle Excel de liquidación de cantera", () => {
  it("exporta por separado precios e importes de material y flete con los datos del transporte propio", () => {
    const fila = filaDetalleCantera(remito({}), "01/12/2026");

    expect(fila).toHaveLength(COLUMNAS_DETALLE_CANTERA.length);
    expect(fila[7]).toBe(2);
    expect(fila[8]).toBe(30);
    expect(fila[9]).toBe(5000);
    expect(fila[10]).toBe(2000);
    expect(fila[11]).toBe(7000);
    expect(fila[12]).toBe(150000);
    expect(fila[13]).toBe(60000);
    expect(fila[14]).toBe(210000);
    expect(fila[15]).toBe("Camión propio (ABC)");
    expect(fila[16]).toBe("ABC · AA123BB");
    expect(fila[17]).toBe("Pérez Juan");
  });

  it("incluye la patente de terceros y el retiro por cliente, y totaliza sin cambiar los importes", () => {
    const propio = remito({});
    const tercero = remito({
      remitoId: "2",
      cantidad: 10,
      precioUnitario: 5000,
      importe: 50000,
      viajes: 1,
      extra: {
        "Precio material": 4000,
        "Precio flete": 1000,
        Transporte: "Tercero: Transporte Sur",
        "Vehículo / Patente": "AC456DE",
      },
    });
    const retiro = remito({
      remitoId: "3",
      cantidad: 20,
      precioUnitario: 4000,
      importe: 80000,
      viajes: 1,
      extra: {
        "Precio material": 4000,
        "Precio flete": 0,
        Transporte: "Lo retira el cliente",
        "Vehículo / Patente": "",
      },
    });
    const rows = [propio, tercero, retiro];

    expect(filaDetalleCantera(tercero, "")[16]).toBe("AC456DE");
    expect(filaDetalleCantera(retiro, "")[15]).toBe("Lo retira el cliente");
    expect(totalesDetalleCantera(rows)).toEqual({ viajes: 4, m3: 60, material: 270000, flete: 70000, total: 340000 });
    expect(totalesDetalleCantera(rows).total).toBe(rows.reduce((suma, r) => suma + r.importe, 0));

    const total = filaTotalDetalleCantera(rows);
    expect(total).toHaveLength(COLUMNAS_DETALLE_CANTERA.length);
    expect(total[7]).toBe(4);
    expect(total[8]).toBe(60);
    expect(total[12]).toBe(270000);
    expect(total[13]).toBe(70000);
    expect(total[14]).toBe(340000);
  });
});
