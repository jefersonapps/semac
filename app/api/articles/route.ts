import { NextResponse } from "next/server";

import { articleErrorResponse } from "@/lib/articles/http";
import { ArticleService } from "@/lib/articles/article.service";
import { toArticleResponse } from "@/lib/articles/article.types";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_FORM",
            message: "Envie o formulário no formato multipart/form-data.",
          },
        },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const fileValue = formData.get("file");
    const article = await new ArticleService().submit({
      title: formData.get("title"),
      file: fileValue instanceof File ? fileValue : null,
    });

    return NextResponse.json(
      { article: toArticleResponse(article) },
      { status: 201 },
    );
  } catch (error) {
    return articleErrorResponse(error);
  }
}
