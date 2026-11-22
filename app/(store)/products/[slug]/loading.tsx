export default function ProductLoading() {
  return (
    <section className="relative isolate overflow-hidden bg-obsidian text-white">
      <div className="container-x grid gap-10 pb-28 pt-28 lg:grid-cols-2 lg:gap-16 lg:pb-20 lg:pt-32">
        <div>
          <div className="h-3 w-40 animate-pulse bg-white/10" />
          <div className="mt-8 aspect-square w-full animate-pulse bg-white/[0.06]" />
          <div className="mt-6 flex gap-3">
            {[0, 1, 2, 3].map((thumb) => (
              <div key={thumb} className="h-20 w-16 animate-pulse bg-white/[0.06]" />
            ))}
          </div>
        </div>

        <div className="lg:pt-10">
          <div className="h-3 w-28 animate-pulse bg-white/10" />
          <div className="mt-4 h-8 w-40 animate-pulse bg-white/10" />
          <div className="mt-6 space-y-3">
            <div className="h-11 w-full animate-pulse bg-white/[0.06]" />
            <div className="h-11 w-full animate-pulse bg-white/[0.06]" />
          </div>
          <div className="mt-6 flex items-stretch gap-3">
            <div className="h-14 w-32 animate-pulse bg-white/[0.06]" />
            <div className="h-14 flex-1 animate-pulse bg-white/[0.09]" />
          </div>
          <div className="mt-7 space-y-2 border-t border-white/10 pt-6">
            <div className="h-3 w-full animate-pulse bg-white/[0.06]" />
            <div className="h-3 w-11/12 animate-pulse bg-white/[0.06]" />
            <div className="h-3 w-2/3 animate-pulse bg-white/[0.06]" />
          </div>
        </div>
      </div>
    </section>
  );
}
