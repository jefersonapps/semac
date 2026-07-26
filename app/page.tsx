import { AlertCircle, BookOpen, Database } from "lucide-react";

import { ArticleList } from "@/components/articles/article-list";
import { ArticleUploadForm } from "@/components/articles/article-upload-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listArticleMetadata } from "@/lib/articles/article.repository";
import type { ArticleMetadata } from "@/lib/articles/article.types";
import { getConfiguredMaxPdfSize } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function Home() {
  let articles: ArticleMetadata[] = [];
  let databaseAvailable = true;

  try {
    articles = await listArticleMetadata();
  } catch (error) {
    databaseAvailable = false;
    console.error("Não foi possível listar os artigos.", {
      error: error instanceof Error ? error.message : "Erro desconhecido",
    });
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-teal-900/10 bg-teal-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex size-10 items-center justify-center rounded-lg bg-white/10">
            <BookOpen className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-200">
              Universidade Estadual da Paraíba
            </p>
            <p className="font-semibold">Semana Acadêmica</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
            Repositório institucional
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            SEMAC — Repositório de Artigos
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Envie e consulte artigos acadêmicos em PDF. Os documentos ficam
            armazenados com segurança no banco de dados do evento.
          </p>
        </section>

        {!databaseAvailable && (
          <Alert className="mt-8 border-amber-300 bg-amber-50 text-amber-950">
            <AlertCircle className="mb-2 size-5" aria-hidden="true" />
            <AlertTitle>Banco de dados indisponível</AlertTitle>
            <AlertDescription>
              Configure a variável <code>DATABASE_URL</code> e execute a
              migração antes de enviar artigos. Consulte o README para os
              comandos.
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] lg:items-start">
          <div className="order-2 lg:order-1">
            <ArticleList articles={articles} />
          </div>

          <Card className="order-1 overflow-hidden lg:order-2 lg:sticky lg:top-6">
            <div className="h-1 bg-gradient-to-r from-teal-700 to-cyan-600" />
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <Database className="size-5" aria-hidden="true" />
              </div>
              <CardTitle>Enviar artigo</CardTitle>
              <CardDescription>
                Informe o título e selecione um único documento.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ArticleUploadForm
                maxFileSizeBytes={getConfiguredMaxPdfSize()}
                databaseAvailable={databaseAvailable}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
