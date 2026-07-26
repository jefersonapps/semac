import { z } from "zod";

export const ARTICLE_TITLE_MAX_LENGTH = 160;

export const articleTitleSchema = z
  .string({ error: "Informe o título do artigo." })
  .trim()
  .min(1, "Informe o título do artigo.")
  .max(
    ARTICLE_TITLE_MAX_LENGTH,
    `O título deve ter no máximo ${ARTICLE_TITLE_MAX_LENGTH} caracteres.`,
  );

export const articleIdSchema = z.uuid("Identificador de artigo inválido.");
