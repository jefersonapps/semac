import "server-only";

import { createHash } from "node:crypto";

import { getConfiguredMaxPdfSize } from "@/lib/env";
import { normalizePdfFileName } from "@/lib/files/safe-file-name";
import {
  PDF_MIME_TYPE,
  validatePdf,
} from "@/lib/files/pdf-validation";
import type { ArticleFileStorage } from "@/lib/storage/article-file-storage";
import { PostgresArticleFileStorage } from "@/lib/storage/postgres-article-file-storage";

import { ArticleError } from "./article.errors";
import { articleTitleSchema } from "./article.schemas";
import type { ArticleMetadata } from "./article.types";

export interface SubmitArticleInput {
  title: unknown;
  file: File | null;
}

export class ArticleService {
  constructor(
    private readonly storage: ArticleFileStorage =
      new PostgresArticleFileStorage(),
  ) {}

  async submit(input: SubmitArticleInput): Promise<ArticleMetadata> {
    const parsedTitle = articleTitleSchema.safeParse(input.title);
    if (!parsedTitle.success) {
      throw new ArticleError(
        "INVALID_TITLE",
        parsedTitle.error.issues[0]?.message ?? "Título inválido.",
        400,
      );
    }

    if (!input.file) {
      throw new ArticleError(
        "MISSING_FILE",
        "Selecione um arquivo PDF.",
        400,
      );
    }

    const buffer = Buffer.from(await input.file.arrayBuffer());
    validatePdf({
      buffer,
      mimeType: input.file.type,
      maxSizeBytes: getConfiguredMaxPdfSize(),
    });

    return this.storage.save({
      title: parsedTitle.data,
      originalFileName: normalizePdfFileName(input.file.name),
      mimeType: PDF_MIME_TYPE,
      sizeBytes: buffer.length,
      checksumSha256: createHash("sha256").update(buffer).digest("hex"),
      data: buffer,
    });
  }

  async getFile(articleId: string) {
    const stored = await this.storage.getByArticleId(articleId);
    if (!stored) {
      throw new ArticleError(
        "ARTICLE_NOT_FOUND",
        "Artigo não encontrado.",
        404,
      );
    }

    return stored;
  }
}
