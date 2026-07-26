import { ArticleError } from "@/lib/articles/article.errors";
import { createPdfResponse } from "@/lib/articles/file-response";
import { articleErrorResponse } from "@/lib/articles/http";
import { articleIdSchema } from "@/lib/articles/article.schemas";
import { ArticleService } from "@/lib/articles/article.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const parsedId = articleIdSchema.safeParse((await context.params).id);
    if (!parsedId.success) {
      throw new ArticleError(
        "ARTICLE_NOT_FOUND",
        "Artigo não encontrado.",
        404,
      );
    }

    const file = await new ArticleService().getFile(parsedId.data);
    return createPdfResponse(file, "attachment");
  } catch (error) {
    return articleErrorResponse(error);
  }
}
