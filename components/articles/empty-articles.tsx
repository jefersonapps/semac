import { FileText } from "lucide-react";

export function EmptyArticles() {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
        <FileText className="size-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-semibold text-slate-900">
        Nenhum artigo enviado
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        Use o formulário acima para adicionar o primeiro artigo acadêmico em
        PDF ao repositório.
      </p>
    </div>
  );
}
