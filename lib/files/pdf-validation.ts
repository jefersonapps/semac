import { ArticleError } from "@/lib/articles/article.errors";

export const PDF_MIME_TYPE = "application/pdf" as const;
const PDF_SIGNATURE = Buffer.from("%PDF-", "ascii");

export interface PdfValidationInput {
  buffer: Buffer;
  mimeType: string;
  maxSizeBytes: number;
}

export function validatePdf({
  buffer,
  mimeType,
  maxSizeBytes,
}: PdfValidationInput): void {
  if (buffer.length === 0) {
    throw new ArticleError("EMPTY_FILE", "O arquivo PDF está vazio.", 400);
  }

  if (buffer.length > maxSizeBytes) {
    throw new ArticleError(
      "FILE_TOO_LARGE",
      `O arquivo ultrapassa o limite de ${formatFileSize(maxSizeBytes)}.`,
      413,
    );
  }

  if (mimeType !== PDF_MIME_TYPE) {
    throw new ArticleError(
      "INVALID_MIME_TYPE",
      "Selecione um arquivo no formato PDF.",
      415,
    );
  }

  if (
    buffer.length < PDF_SIGNATURE.length ||
    !buffer.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE)
  ) {
    throw new ArticleError(
      "INVALID_PDF_SIGNATURE",
      "O arquivo selecionado não parece ser um PDF válido.",
      415,
    );
  }
}

export function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  }

  const megabytes = sizeBytes / (1024 * 1024);
  return `${new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
    minimumFractionDigits: Number.isInteger(megabytes) ? 0 : 1,
  }).format(megabytes)} MB`;
}
