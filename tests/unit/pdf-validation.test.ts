import { describe, expect, it } from "vitest";

import { ArticleError } from "@/lib/articles/article.errors";
import {
  formatFileSize,
  validatePdf,
} from "@/lib/files/pdf-validation";

const MAX_SIZE = 2 * 1024 * 1024;

function pdfBuffer(size: number): Buffer {
  const buffer = Buffer.alloc(size);
  Buffer.from("%PDF-", "ascii").copy(buffer);
  return buffer;
}

function expectArticleError(
  callback: () => void,
  code: ArticleError["code"],
) {
  try {
    callback();
    throw new Error("Era esperado um ArticleError.");
  } catch (error) {
    expect(error).toBeInstanceOf(ArticleError);
    expect((error as ArticleError).code).toBe(code);
  }
}

describe("validatePdf", () => {
  it("aceita exatamente o limite configurado", () => {
    expect(() =>
      validatePdf({
        buffer: pdfBuffer(MAX_SIZE),
        mimeType: "application/pdf",
        maxSizeBytes: MAX_SIZE,
      }),
    ).not.toThrow();
  });

  it("rejeita um byte acima do limite", () => {
    expectArticleError(
      () =>
        validatePdf({
          buffer: pdfBuffer(MAX_SIZE + 1),
          mimeType: "application/pdf",
          maxSizeBytes: MAX_SIZE,
        }),
      "FILE_TOO_LARGE",
    );
  });

  it("rejeita arquivo vazio", () => {
    expectArticleError(
      () =>
        validatePdf({
          buffer: Buffer.alloc(0),
          mimeType: "application/pdf",
          maxSizeBytes: MAX_SIZE,
        }),
      "EMPTY_FILE",
    );
  });

  it("rejeita MIME incorreto", () => {
    expectArticleError(
      () =>
        validatePdf({
          buffer: pdfBuffer(10),
          mimeType: "text/plain",
          maxSizeBytes: MAX_SIZE,
        }),
      "INVALID_MIME_TYPE",
    );
  });

  it("rejeita extensão aparente sem assinatura PDF", () => {
    expectArticleError(
      () =>
        validatePdf({
          buffer: Buffer.from("isto não é um PDF"),
          mimeType: "application/pdf",
          maxSizeBytes: MAX_SIZE,
        }),
      "INVALID_PDF_SIGNATURE",
    );
  });

  it("aceita assinatura %PDF-", () => {
    expect(() =>
      validatePdf({
        buffer: Buffer.from("%PDF-1.7\nconteúdo"),
        mimeType: "application/pdf",
        maxSizeBytes: MAX_SIZE,
      }),
    ).not.toThrow();
  });
});

describe("formatFileSize", () => {
  it("formata bytes em KB e MiB em português", () => {
    expect(formatFileSize(1024)).toBe("1 KB");
    expect(formatFileSize(MAX_SIZE)).toBe("2 MB");
    expect(formatFileSize(1536 * 1024)).toBe("1,5 MB");
  });
});
