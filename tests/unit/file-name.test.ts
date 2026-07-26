import { describe, expect, it } from "vitest";

import { createContentDisposition } from "@/lib/files/content-disposition";
import { normalizePdfFileName } from "@/lib/files/safe-file-name";

describe("normalizePdfFileName", () => {
  it("remove caminho, caracteres perigosos e força .pdf", () => {
    expect(normalizePdfFileName("../../Meu: artigo?.PDF")).toBe(
      "Meu- artigo-.pdf",
    );
  });

  it("fornece um nome padrão quando a entrada não é útil", () => {
    expect(normalizePdfFileName("...")).toBe("artigo.pdf");
  });

  it("preserva caracteres legíveis", () => {
    expect(normalizePdfFileName("Práticas pedagógicas.pdf")).toBe(
      "Práticas pedagógicas.pdf",
    );
  });
});

describe("createContentDisposition", () => {
  it("gera fallback ASCII e nome UTF-8 seguro para download", () => {
    const header = createContentDisposition(
      "attachment",
      'Práticas "2026".pdf',
    );

    expect(header).toContain(
      'attachment; filename="Praticas _2026_.pdf"',
    );
    expect(header).toContain(
      "filename*=UTF-8''Pr%C3%A1ticas%20%222026%22.pdf",
    );
    expect(header).not.toContain("\r");
    expect(header).not.toContain("\n");
  });
});
