import { Skeleton, SkeletonText } from '@/components/ui/skeleton';

export default function LessonLoading() {
  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden -m-4 lg:-m-6">
      <aside className="hidden lg:flex w-[300px] border-r border-border bg-background flex-col">
        <div className="border-b border-border px-4 py-3 space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="border-b border-border px-4 py-3 space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-8" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
        <div className="flex-1 overflow-hidden space-y-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="border-b border-border px-4 py-3 space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-36" />
              <div className="space-y-1.5 pl-1">
                {Array.from({ length: 2 }).map((_, j) => (
                  <div key={j} className="flex items-center gap-2.5">
                    <Skeleton className="h-3.5 w-3.5 rounded-full" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border bg-background px-4 py-2.5 lg:px-6">
          <div className="min-w-0 flex-1 space-y-1">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-5 w-16 rounded-md" />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8 lg:py-8 space-y-6">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <div className="rounded-xl border border-border bg-background p-6 lg:p-8 space-y-4">
              <Skeleton className="h-5 w-3/4" />
              <SkeletonText lines={5} />
            </div>
          </div>
        </div>

        <div className="border-t border-border bg-background px-4 py-3 lg:px-6">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <Skeleton className="h-8 w-32 rounded-lg" />
            <Skeleton className="h-8 w-28 rounded-lg" />
            <Skeleton className="h-8 w-32 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
