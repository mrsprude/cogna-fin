import { describe, expect, it } from "vitest";
import { alvoAtingido, faltaParaAlvo, type Meta, ordenarMetas, placarDoAno, prazoVencido, progressoDaMeta } from "./meta";

const meta = (m: Partial<Meta>): Meta => ({
  id: "m",
  ano: 2026,
  titulo: "Reserva",
  tipo: "savings",
  valorAlvo: 1000000,
  valorAtual: 300000,
  prazo: null,
  status: "active",
  observacoes: null,
  ...m,
});

describe("progresso da meta", () => {
  it("fração do alvo, falta e se atingiu", () => {
    const m = meta({});
    expect(progressoDaMeta(m)).toBe(0.3);
    expect(faltaParaAlvo(m)).toBe(700000);
    expect(alvoAtingido(m)).toBe(false);
  });
  it("passou do alvo: progresso acima de 1, falta zero", () => {
    const m = meta({ valorAtual: 1200000 });
    expect(progressoDaMeta(m)).toBe(1.2);
    expect(faltaParaAlvo(m)).toBe(0);
    expect(alvoAtingido(m)).toBe(true);
  });
  it("meta sem valor alvo não tem progresso", () => {
    const m = meta({ valorAlvo: null });
    expect(progressoDaMeta(m)).toBeNull();
    expect(faltaParaAlvo(m)).toBeNull();
    expect(alvoAtingido(m)).toBe(false);
  });
});

describe("prazoVencido", () => {
  it("só vence meta em andamento com prazo no passado", () => {
    expect(prazoVencido(meta({ prazo: "2026-06-30" }), "2026-07-01")).toBe(true);
    expect(prazoVencido(meta({ prazo: "2026-07-01" }), "2026-07-01")).toBe(false);
    expect(prazoVencido(meta({ prazo: "2026-06-30", status: "done" }), "2026-07-01")).toBe(false);
    expect(prazoVencido(meta({ prazo: null }), "2026-07-01")).toBe(false);
  });
});

describe("placarDoAno", () => {
  it("desistidas não contam", () => {
    expect(placarDoAno([{ status: "done" }, { status: "active" }, { status: "dropped" }, { status: "done" }])).toEqual({
      concluidas: 2,
      total: 3,
    });
  });
});

describe("ordenarMetas", () => {
  it("em andamento por prazo, depois concluídas e desistidas", () => {
    const lista = [
      meta({ id: "d", status: "dropped" }),
      meta({ id: "c", status: "done" }),
      meta({ id: "semPrazo", prazo: null }),
      meta({ id: "dez", prazo: "2026-12-31" }),
      meta({ id: "mar", prazo: "2026-03-31" }),
    ];
    expect(ordenarMetas(lista).map((m) => m.id)).toEqual(["mar", "dez", "semPrazo", "c", "d"]);
  });
});
