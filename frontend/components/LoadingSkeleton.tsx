export const LoadingSkeleton = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-300 rounded ${className}`} />
);

export const SkeletonCard = () => (
  <div className="bg-white rounded-lg shadow-md border border-gray-200 p-5 space-y-4">
    <LoadingSkeleton className="h-6 w-3/4" />
    <LoadingSkeleton className="h-4 w-full" />
    <LoadingSkeleton className="h-4 w-5/6" />
    <div className="flex gap-2">
      <LoadingSkeleton className="h-6 w-16" />
      <LoadingSkeleton className="h-6 w-16" />
    </div>
    <div className="flex gap-2">
      <LoadingSkeleton className="h-8 w-20" />
      <LoadingSkeleton className="h-8 w-20" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 5 }: { count?: number }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);
