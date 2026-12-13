export function CardSkeleton() {
  return (
    <div className="w-[132px] shrink-0 sm:w-[158px] md:w-[176px]">
      <div className="skeleton aspect-[2/3] rounded-md" />
      <div className="skeleton mt-2 h-2.5 w-4/5 rounded" />
    </div>
  );
}

export function RowSkeleton({ title }: { title?: string }) {
  return (
    <section className="mt-7">
      <div className="mb-3 px-4 sm:px-8">
        <div className="skeleton h-5 w-40 rounded" />
        {title ? <span className="sr-only">{title}</span> : null}
      </div>
      <div className="flex gap-2 overflow-hidden px-4 sm:px-8">
        {Array.from({ length: 9 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[68vh] min-h-[420px] w-full">
      <div className="skeleton absolute inset-0" />
      <div className="absolute bottom-16 right-4 w-72 space-y-3 sm:right-8">
        <div className="skeleton h-9 w-64 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-4/5 rounded" />
        <div className="skeleton h-10 w-44 rounded" />
      </div>
      <p className="absolute inset-x-0 bottom-4 text-center text-xs text-white/50">جارٍ تحميل الأفلام والمسلسلات…</p>
    </div>
  );
}

export function GridSkeleton({ n = 12 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[2/3] rounded-md" />
          <div className="skeleton mt-2 h-2.5 w-4/5 rounded" />
        </div>
      ))}
    </div>
  );
}
