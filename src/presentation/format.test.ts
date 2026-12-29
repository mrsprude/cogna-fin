import { describe, expect, it } from "vitest";
import { rotuloDoDia } from "./format";

describe("rotuloDoDia", () => {
  it("hoje, ontem e amanhã, também na virada do ano", () => {
    expect(["2027-01-01", "2026-12-31", "2027-01-02"].map((d) => rotuloDoDia(d, "2027-01-01"))).toEqual(["Hoje", "Ontem", "Amanhã"]);
  });
  it("outras datas por extenso; o ano só aparece se for diferente", () => {
    expect(rotuloDoDia("2027-03-05", "2027-01-01")).toBe("5 de março");
    expect(rotuloDoDia("2026-12-30", "2027-01-01")).toBe("30 de dezembro de 2026");
  });
});
