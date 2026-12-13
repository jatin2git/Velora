type ProductCardSkeletonProps = {
  count?: number;
  className?: string;
};

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-[#eae5dc] bg-white">
      <div className="skeleton aspect-[4/3.8]" />
      <div className="space-y-2.5 p-3">
        <div className="skeleton h-2 w-1/3 rounded-full" />
        <div className="skeleton h-3 w-4/5 rounded-full" />
        <div className="skeleton h-3 w-1/2 rounded-full" />
        <div className="grid grid-cols-2 gap-1 pt-2">
          <div className="skeleton h-7 rounded-sm" />
          <div className="skeleton h-7 rounded-sm" />
        </div>
      </div>
    </div>
  );
}

/** Shimmering placeholder grid shown while products load. */
export default function ProductCardSkeleton({
  count = 4,
  className = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4",
}: ProductCardSkeletonProps) {
  return (
    <div className={className} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
