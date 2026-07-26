import { ArticleListSkeleton } from "@/components/articles/article-list-skeleton";

export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <ArticleListSkeleton />
    </main>
  );
}
