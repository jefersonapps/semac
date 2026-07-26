import { CalendarDays, Download, ExternalLink, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ArticleMetadata } from "@/lib/articles/article.types";
import { formatFileSize } from "@/lib/files/pdf-validation";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Recife",
});

export function ArticleCard({ article }: { article: ArticleMetadata }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
              <FileText className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold leading-snug text-slate-950">
                {article.title}
              </h3>
              <p
                className="mt-1 truncate text-sm text-slate-600"
                title={article.originalFileName}
              >
                {article.originalFileName}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <Badge>{formatFileSize(article.sizeBytes)}</Badge>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Enviado em {dateFormatter.format(article.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 xs:flex-row sm:flex-row">
          <Button asChild variant="outline" size="sm">
            <a
              href={`/api/articles/${article.id}/file`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visualizar ${article.title} em nova aba`}
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              Visualizar
            </a>
          </Button>
          <Button asChild size="sm">
            <a
              href={`/api/articles/${article.id}/download`}
              aria-label={`Baixar ${article.title}`}
            >
              <Download className="size-4" aria-hidden="true" />
              Baixar
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
