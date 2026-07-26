import { createHash, randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { listArticleMetadata } from "@/lib/articles/article.repository";
import { PostgresArticleFileStorage } from "@/lib/storage/postgres-article-file-storage";

const hasDatabase = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabase)("PostgresArticleFileStorage com Neon", () => {
  it("faz round-trip de BYTEA sem incluir o binário na listagem", async () => {
    const storage = new PostgresArticleFileStorage();
    const marker = randomUUID();
    const data = Buffer.from(
      `%PDF-1.4
1 0 obj
<< /Type /Catalog >>
endobj
%%EOF
${marker}`,
    );
    const checksum = createHash("sha256").update(data).digest("hex");
    let createdId: string | undefined;

    try {
      const created = await storage.save({
        title: `Teste de integração ${marker}`,
        originalFileName: "teste-integracao.pdf",
        mimeType: "application/pdf",
        sizeBytes: data.length,
        checksumSha256: checksum,
        data,
      });
      createdId = created.id;

      const metadata = await listArticleMetadata();
      const listed = metadata.find((article) => article.id === created.id);
      expect(listed).toBeDefined();
      expect(listed).not.toHaveProperty("pdfData");
      expect(listed).not.toHaveProperty("data");

      const recovered = await storage.getByArticleId(created.id);
      expect(recovered).not.toBeNull();
      expect(recovered?.sizeBytes).toBe(data.length);
      expect(
        createHash("sha256").update(recovered?.data ?? Buffer.alloc(0)).digest("hex"),
      ).toBe(checksum);
    } finally {
      if (createdId) {
        await storage.deleteByArticleId(createdId);
      }
    }
  });
});
