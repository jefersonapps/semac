function asciiFallback(fileName: string): string {
  const ascii = fileName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/["\\;]/g, "_")
    .trim();

  return ascii || "artigo.pdf";
}

export function createContentDisposition(
  disposition: "inline" | "attachment",
  fileName: string,
): string {
  const fallback = asciiFallback(fileName);
  const encoded = encodeURIComponent(fileName).replace(
    /['()*]/g,
    (character) =>
      `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  return `${disposition}; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}
