import "server-only";

import { eq } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { articles } from "@/lib/db/schema";

import type {
  ArticleFileStorage,
  SaveArticleFileInput,
  SavedArticleFile,
  StoredArticleFile,
} from "./article-file-storage";

export class PostgresArticleFileStorage implements ArticleFileStorage {
  async save(input: SaveArticleFileInput): Promise<SavedArticleFile> {
    const [saved] = await getDb()
      .insert(articles)
      .values({
        title: input.title,
        originalFileName: input.originalFileName,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        checksumSha256: input.checksumSha256,
        pdfData: input.data,
      })
      .returning({
        id: articles.id,
        title: articles.title,
        originalFileName: articles.originalFileName,
        mimeType: articles.mimeType,
        sizeBytes: articles.sizeBytes,
        checksumSha256: articles.checksumSha256,
        createdAt: articles.createdAt,
        updatedAt: articles.updatedAt,
      });

    if (!saved) {
      throw new Error("O banco não retornou o artigo inserido.");
    }

    return {
      ...saved,
      mimeType: "application/pdf",
    };
  }

  async getByArticleId(articleId: string): Promise<StoredArticleFile | null> {
    const [stored] = await getDb()
      .select({
        id: articles.id,
        originalFileName: articles.originalFileName,
        mimeType: articles.mimeType,
        sizeBytes: articles.sizeBytes,
        checksumSha256: articles.checksumSha256,
        data: articles.pdfData,
      })
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    return stored
      ? {
          ...stored,
          mimeType: "application/pdf",
        }
      : null;
  }

  async deleteByArticleId(articleId: string): Promise<void> {
    await getDb().delete(articles).where(eq(articles.id, articleId));
  }
}
