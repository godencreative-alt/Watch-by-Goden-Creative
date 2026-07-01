import { cn } from '../../lib/utils';

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-frost border border-ink/5', className)}
      {...props}
    />
  );
}

function MovieCardSkeleton() {
  return (
    <div className="space-y-3 p-1.5">
      <Skeleton className="aspect-[2/3] w-full rounded-md" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-3 w-2/5" />
    </div>
  );
}

function MovieGridSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}

export { Skeleton, MovieCardSkeleton, MovieGridSkeleton };
