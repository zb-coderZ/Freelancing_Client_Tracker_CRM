export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="animate-pulse divide-y divide-gray-100 dark:divide-navy-700">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-4">
          <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-navy-700" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-navy-700" />
            <div className="h-3 w-1/4 rounded bg-gray-200 dark:bg-navy-700" />
          </div>
          <div className="h-6 w-24 rounded-full bg-gray-200 dark:bg-navy-700" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card animate-pulse p-5">
          <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-navy-700" />
          <div className="mt-3 h-7 w-1/3 rounded bg-gray-200 dark:bg-navy-700" />
        </div>
      ))}
    </div>
  );
}
