import { z } from "zod";

export const DEFAULT_MAX_PDF_SIZE_BYTES = 2 * 1024 * 1024;

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().url("DATABASE_URL deve ser uma URL válida."),
  MAX_PDF_SIZE_BYTES: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_MAX_PDF_SIZE_BYTES),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  cachedEnv ??= serverEnvSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    MAX_PDF_SIZE_BYTES: process.env.MAX_PDF_SIZE_BYTES,
  });

  return cachedEnv;
}

export function getConfiguredMaxPdfSize(): number {
  const parsed = z.coerce.number().int().positive().safeParse(
    process.env.MAX_PDF_SIZE_BYTES,
  );

  return parsed.success ? parsed.data : DEFAULT_MAX_PDF_SIZE_BYTES;
}
