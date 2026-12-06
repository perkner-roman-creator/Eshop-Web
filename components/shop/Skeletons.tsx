export function ProductPageSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="mb-8 h-4 w-64 rounded-full bg-sand" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-4/5 rounded-3xl bg-sand" />
        <div className="space-y-5">
          <div className="h-12 w-3/4 rounded-xl bg-sand" />
          <div className="h-4 w-40 rounded-full bg-sand" />
          <div className="h-9 w-32 rounded-xl bg-sand" />
          <div className="h-20 rounded-xl bg-sand" />
          <div className="h-10 w-56 rounded-full bg-sand" />
          <div className="h-12 w-full max-w-sm rounded-full bg-sand" />
        </div>
      </div>
    </div>
  );
}

export function ShopPageSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="border-b border-line bg-sand/50">
        <div className="mx-auto max-w-7xl space-y-4 px-5 py-14 sm:px-8 lg:py-20">
          <div className="h-3 w-32 rounded-full bg-sand" />
          <div className="h-14 w-72 rounded-xl bg-sand" />
          <div className="h-5 w-96 max-w-full rounded-full bg-sand" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-10 sm:px-8 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-4/5 rounded-2xl bg-sand" />
        ))}
      </div>
    </div>
  );
}
