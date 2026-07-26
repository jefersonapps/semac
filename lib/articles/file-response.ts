import { createContentDisposition } from "@/lib/files/content-disposition";
import type { StoredArticleFile } from "@/lib/storage/article-file-storage";

export function createPdfResponse(
  file: StoredArticleFile,
  disposition: "inline" | "attachment",
): Response {
  return new Response(new Uint8Array(file.data), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": createContentDisposition(
        disposition,
        file.originalFileName,
      ),
      "Content-Length": String(file.sizeBytes),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
