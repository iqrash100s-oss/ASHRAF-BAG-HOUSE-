/* Route-level loading state — premium skeletons. */
export default function Loading() {
  return (
    <div className="container-site py-16" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-[60vh] min-h-96 rounded-3xl" />
      <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="skeleton aspect-[4/5] rounded-2xl" />
            <div className="skeleton h-4 w-3/4 rounded-full" />
            <div className="skeleton h-4 w-1/2 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
