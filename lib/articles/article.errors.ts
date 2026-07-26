export type ArticleErrorCode =
  | "INVALID_TITLE"
  | "MISSING_FILE"
  | "EMPTY_FILE"
  | "FILE_TOO_LARGE"
  | "INVALID_MIME_TYPE"
  | "INVALID_PDF_SIGNATURE"
  | "ARTICLE_NOT_FOUND";

export class ArticleError extends Error {
  constructor(
    public readonly code: ArticleErrorCode,
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ArticleError";
  }
}
