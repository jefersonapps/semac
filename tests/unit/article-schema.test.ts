import { describe, expect, it } from "vitest";

import {
  ARTICLE_TITLE_MAX_LENGTH,
  articleTitleSchema,
} from "@/lib/articles/article.schemas";

describe("articleTitleSchema", () => {
  it("normaliza espaços externos", () => {
    expect(articleTitleSchema.parse("  Um artigo  ")).toBe("Um artigo");
  });

  it("rejeita título vazio", () => {
    expect(articleTitleSchema.safeParse("   ").success).toBe(false);
  });

  it("rejeita título acima do limite", () => {
    expect(
      articleTitleSchema.safeParse("a".repeat(ARTICLE_TITLE_MAX_LENGTH + 1))
        .success,
    ).toBe(false);
  });
});
