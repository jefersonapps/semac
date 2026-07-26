export const USER_ROLES = ["admin", "advisor", "student"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface ArticleMetadata {
  id: string;
  title: string;
  originalFileName: string;
  mimeType: "application/pdf";
  sizeBytes: number;
  checksumSha256: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ArticleResponse {
  id: string;
  title: string;
  originalFileName: string;
  mimeType: "application/pdf";
  sizeBytes: number;
  createdAt: string;
  viewUrl: string;
  downloadUrl: string;
}

export function toArticleResponse(article: ArticleMetadata): ArticleResponse {
  return {
    id: article.id,
    title: article.title,
    originalFileName: article.originalFileName,
    mimeType: article.mimeType,
    sizeBytes: article.sizeBytes,
    createdAt: article.createdAt.toISOString(),
    viewUrl: `/api/articles/${article.id}/file`,
    downloadUrl: `/api/articles/${article.id}/download`,
  };
}
