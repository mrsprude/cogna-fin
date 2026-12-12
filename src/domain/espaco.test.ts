import { describe, expect, it } from "vitest";
import { linkDoConvite, normalizarEmail } from "./espaco";

describe("convite", () => {
  it("normaliza o email como o banco compara", () => {
    expect(normalizarEmail("  Marido@Email.COM ")).toBe("marido@email.com");
  });
  it("monta o link do onboarding com o token", () => {
    expect(linkDoConvite("http://localhost:3000", "abc")).toBe("http://localhost:3000/onboarding?token=abc");
  });
});
