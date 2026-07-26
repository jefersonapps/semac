import { NextResponse } from "next/server";

import { ArticleError } from "./article.errors";

export function articleErrorResponse(error: unknown): NextResponse {
  if (error instanceof ArticleError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  }

  console.error("Falha inesperada ao processar artigo.", {
    error: error instanceof Error ? error.message : "Erro desconhecido",
  });

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "Não foi possível concluir a operação. Tente novamente.",
      },
    },
    { status: 500 },
  );
}
