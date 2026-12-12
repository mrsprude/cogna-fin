import { describe, expect, it } from "vitest";
import { centavosParaReais, paraCentavos, reaisParaCentavos } from "./dinheiro";

describe("paraCentavos", () => {
  it.each([
    ["12", 1200],
    ["12,3", 1230],
    ["12,34", 1234],
    ["0,07", 7],
    [",5", 50],
    ["1.234,56", 123456],
    ["1.234.567,89", 123456789],
    ["12.5", 1250],
    ["12.50", 1250],
    ["1.234", 123400],
    [" R$ 1.500,00 ", 150000],
    ["0", 0],
  ])("'%s' vira %i centavos", (texto, esperado) => {
    expect(paraCentavos(texto)).toBe(esperado);
  });

  it.each(["", ",", "abc", "-5", "12,345", "1,2,3", "12.3.4", "1.23,45", "1e3"])(
    "'%s' é inválido",
    (texto) => {
      expect(paraCentavos(texto)).toBeNull();
    }
  );
});

describe("conversão com o banco (reais)", () => {
  it("reaisParaCentavos arredonda erros de ponto flutuante", () => {
    expect(reaisParaCentavos(0.1 + 0.2)).toBe(30);
    expect(reaisParaCentavos("1500.55")).toBe(150055);
  });

  it("centavosParaReais", () => {
    expect(centavosParaReais(123456)).toBe(1234.56);
    expect(centavosParaReais(7)).toBe(0.07);
  });
});
