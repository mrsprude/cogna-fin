import { describe, expect, it } from "vitest";
import { paraCentavos } from "@/domain/dinheiro";
import { brlCentavos, centavosParaTexto } from "./format";

describe("formatação de centavos", () => {
  it("brlCentavos", () => {
    expect(brlCentavos(123456).replace(/\s/g, " ")).toBe("R$ 1.234,56");
  });
  it("centavosParaTexto volta a ser lido igual por paraCentavos", () => {
    for (const c of [0, 7, 150000, 123456789]) expect(paraCentavos(centavosParaTexto(c))).toBe(c);
  });
});
