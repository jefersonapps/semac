import "server-only";

import { desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { articles } from "@/lib/db/schema";

import type { ArticleMetadata } from "./article.types";

const metadataProjection = {
  id: articles.id,
  title: articles.title,
  originalFileName: articles.originalFileName,
  mimeType: articles.mimeType,
  sizeBytes: articles.sizeBytes,
  checksumSha256: articles.checksumSha256,
  createdAt: articles.createdAt,
  updatedAt: articles.updatedAt,
};

export async function listArticleMetadata(): Promise<ArticleMetadata[]> {
  const rows = await getDb()
    .select(metadataProjection)
    .from(articles)
    .orderBy(desc(articles.createdAt));

  return rows.map((row) => ({ ...row, mimeType: "application/pdf" }));
}

export async function deleteArticleById(articleId: string): Promise<void> {
  await getDb().delete(articles).where(eq(articles.id, articleId));
}
