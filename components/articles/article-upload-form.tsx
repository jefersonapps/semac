"use client";

import { useRef, useState, type FormEvent } from "react";
import { FileUp, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ARTICLE_TITLE_MAX_LENGTH } from "@/lib/articles/article.schemas";
import { formatFileSize } from "@/lib/files/pdf-validation";

interface ArticleUploadFormProps {
  maxFileSizeBytes: number;
  databaseAvailable: boolean;
}

interface ApiErrorPayload {
  error?: {
    message?: string;
  };
}

function getApiErrorMessage(payload: unknown): string | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload
  ) {
    const error = (payload as ApiErrorPayload).error;
    return typeof error?.message === "string" ? error.message : undefined;
  }
}

export function ArticleUploadForm({
  maxFileSizeBytes,
  databaseAvailable,
}: ArticleUploadFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();

    if (!title) {
      setMessage({ kind: "error", text: "Informe o título do artigo." });
      return;
    }
    if (title.length > ARTICLE_TITLE_MAX_LENGTH) {
      setMessage({
        kind: "error",
        text: `O título deve ter no máximo ${ARTICLE_TITLE_MAX_LENGTH} caracteres.`,
      });
      return;
    }
    if (!selectedFile) {
      setMessage({ kind: "error", text: "Selecione um arquivo PDF." });
      return;
    }
    if (selectedFile.size === 0) {
      setMessage({ kind: "error", text: "O arquivo PDF está vazio." });
      return;
    }
    if (selectedFile.size > maxFileSizeBytes) {
      setMessage({
        kind: "error",
        text: `O arquivo ultrapassa o limite de ${formatFileSize(maxFileSizeBytes)}.`,
      });
      return;
    }
    if (selectedFile.type !== "application/pdf") {
      setMessage({
        kind: "error",
        text: "Selecione um arquivo no formato PDF.",
      });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/articles", {
        method: "POST",
        body: formData,
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(payload) ??
            "Não foi possível enviar o artigo. Tente novamente.",
        );
      }

      formRef.current?.reset();
      setSelectedFile(null);
      setMessage({
        kind: "success",
        text: "Artigo enviado e armazenado com sucesso.",
      });
      toast.success("Artigo enviado com sucesso.");
      router.refresh();
    } catch (error) {
      const text =
        error instanceof Error
          ? error.message
          : "Não foi possível enviar o artigo. Tente novamente.";
      setMessage({ kind: "error", text });
      toast.error(text);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="article-title">Título do artigo</Label>
        <Input
          id="article-title"
          name="title"
          type="text"
          maxLength={ARTICLE_TITLE_MAX_LENGTH}
          placeholder="Ex.: Formação docente e práticas inclusivas"
          autoComplete="off"
          required
          disabled={isSubmitting || !databaseAvailable}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="article-file">Arquivo PDF</Label>
        <Input
          id="article-file"
          name="file"
          type="file"
          accept="application/pdf,.pdf"
          required
          disabled={isSubmitting || !databaseAvailable}
          className="h-auto min-h-11 cursor-pointer py-2"
          onChange={(event) => {
            setSelectedFile(event.target.files?.[0] ?? null);
            setMessage(null);
          }}
        />
        <p id="file-help" className="text-xs text-slate-600">
          Somente PDF, até {formatFileSize(maxFileSizeBytes)}.
        </p>
        {selectedFile && (
          <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <span className="font-medium">{selectedFile.name}</span>
            {" · "}
            {formatFileSize(selectedFile.size)}
          </p>
        )}
      </div>

      <div aria-live="polite" aria-atomic="true" className="min-h-5">
        {message && (
          <p
            className={
              message.kind === "success"
                ? "text-sm font-medium text-emerald-700"
                : "text-sm font-medium text-red-700"
            }
          >
            {message.text}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting || !databaseAvailable}
        className="w-full sm:w-auto"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Enviando...
          </>
        ) : (
          <>
            <FileUp className="size-4" aria-hidden="true" />
            Enviar artigo
          </>
        )}
      </Button>
    </form>
  );
}
