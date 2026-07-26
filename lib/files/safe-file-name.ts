const MAX_FILE_NAME_LENGTH = 180;

export function normalizePdfFileName(input: string): string {
  const withoutPath = input.split(/[\\/]/).pop() ?? "";
  const normalized = withoutPath
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[<>:"|?*]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.+$/g, "");

  const withoutExtension = normalized.replace(/\.pdf$/i, "").trim();
  const safeBase = (withoutExtension || "artigo")
    .slice(0, MAX_FILE_NAME_LENGTH - 4)
    .replace(/\.+$/g, "");

  return `${safeBase || "artigo"}.pdf`;
}
