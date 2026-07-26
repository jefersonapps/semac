import type { ArticleMetadata } from "@/lib/articles/article.types";

export interface SaveArticleFileInput {
  title: string;
  originalFileName: string;
  mimeType: "application/pdf";
  sizeBytes: number;
  checksumSha256: string;
  data: Buffer;
}

export type SavedArticleFile = ArticleMetadata;

export interface StoredArticleFile {
  id: string;
  originalFileName: string;
  mimeType: "application/pdf";
  sizeBytes: number;
  checksumSha256: string;
  data: Buffer;
}

export interface ArticleFileStorage {
  save(input: SaveArticleFileInput): Promise<SavedArticleFile>;
  getByArticleId(articleId: string): Promise<StoredArticleFile | null>;
  deleteByArticleId(articleId: string): Promise<void>;
}
