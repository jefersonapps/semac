import { Skeleton } from "@/components/ui/skeleton";

export function ArticleListSkeleton() {
  return (
    <div className="space-y-4" aria-label="Carregando artigos">
      <Skeleton className="h-8 w-52" />
      {[1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-32 w-full rounded-xl" />
      ))}
    </div>
  );
}
