export function TaskSkeleton() {
  return (
    <div className="space-y-2.5" aria-label="Loading tasks">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="h-4 w-4 shrink-0 animate-pulse rounded border border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
          </div>
          <div className="h-5 w-14 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}
