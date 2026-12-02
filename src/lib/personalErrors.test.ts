import { describe, expect, it } from "vitest";
import { getPersonalErrorMessage } from "./personalErrors";

describe("errores de datos únicos del personal", () => {
  it("identifica un DNI duplicado aunque la cuenta bancaria esté vacía", () => {
    const message = getPersonalErrorMessage({
      code: "23505",
      message: 'duplicate key value violates unique constraint "personal_dni_key"',
      details: null,
    }, "crear");

    expect(message).toContain("El DNI ya está registrado");
    expect(message).not.toContain("cuenta bancaria ya está registrada");
  });

  it("identifica una cuenta bancaria duplicada", () => {
    const message = getPersonalErrorMessage({
      code: "23505",
      message: 'duplicate key value violates unique constraint "personal_numero_cuenta_unique"',
    }, "crear");

    expect(message).toBe("El número de cuenta bancaria ya está registrado por otro empleado.");
  });

  it("no atribuye a la cuenta una restricción única desconocida", () => {
    const message = getPersonalErrorMessage({ code: "23505", message: "duplicate key" }, "actualizar");

    expect(message).toContain("Revisá el DNI y el número de cuenta");
  });
});
