import { LibraryBig } from "lucide-react";

import type { ArticleMetadata } from "@/lib/articles/article.types";

import { ArticleCard } from "./article-card";
import { EmptyArticles } from "./empty-articles";

export function ArticleList({ articles }: { articles: ArticleMetadata[] }) {
  return (
    <section aria-labelledby="articles-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-teal-700">
            Acervo
          </p>
          <h2
            id="articles-heading"
            className="mt-1 text-2xl font-bold tracking-tight text-slate-950"
          >
            Artigos enviados
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 text-sm text-slate-600">
          <LibraryBig className="size-4" aria-hidden="true" />
          {articles.length} {articles.length === 1 ? "artigo" : "artigos"}
        </span>
      </div>

      {articles.length === 0 ? (
        <EmptyArticles />
      ) : (
        <div className="grid gap-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </section>
  );
}
