export default function DashboardLoading() {
  return (
    <div className="flex flex-col animate-pulse">
      {/* Header skeleton */}
      <div className="border-b border-gray-100 bg-white px-4 py-4 sm:px-6">
        <div className="h-5 w-32 rounded-lg bg-gray-100" />
        <div className="mt-1.5 h-3.5 w-48 rounded-lg bg-gray-50" />
      </div>

      {/* Content skeleton */}
      <div className="flex-1 px-4 py-6 sm:px-6 md:px-10">
        <div className="mx-auto max-w-2xl space-y-6">
          {/* Hero block */}
          <div className="flex flex-col items-center gap-3">
            <div className="h-6 w-24 rounded-full bg-gray-100" />
            <div className="h-7 w-48 rounded-lg bg-gray-100" />
            <div className="h-4 w-72 max-w-full rounded-lg bg-gray-50" />
          </div>

          {/* Card skeleton */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="h-12 w-full rounded-2xl bg-gray-100" />
            <div className="mt-4 h-12 w-full rounded-2xl bg-gray-50" />
          </div>

          {/* Tip line */}
          <div className="mx-auto h-3 w-56 rounded-lg bg-gray-50" />

          {/* List skeleton */}
          <div className="mt-8 space-y-3">
            <div className="h-4 w-36 rounded-lg bg-gray-100" />
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="h-14 w-24 flex-shrink-0 rounded-lg bg-gray-100" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-4 w-3/4 rounded-lg bg-gray-100" />
                  <div className="h-3 w-1/3 rounded-lg bg-gray-50" />
                  <div className="h-3 w-1/2 rounded-lg bg-gray-50" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
