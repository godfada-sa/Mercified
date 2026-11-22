const CARDS = Array.from({ length: 8 }, (_, index) => index);

export default function CollectionsLoading() {
  return (
    <>
      <section className="bg-bone pb-4 pt-24 sm:pt-28">
        <div className="container-x">
          <div className="h-3 w-32 animate-pulse bg-obsidian/10" />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-obsidian/10 pb-4">
            <div className="h-7 w-48 animate-pulse bg-obsidian/10 sm:h-9" />
            <div className="flex gap-1.5">
              <div className="h-8 w-14 animate-pulse border border-obsidian/10" />
              <div className="h-8 w-20 animate-pulse border border-obsidian/10" />
              <div className="h-8 w-12 animate-pulse border border-obsidian/10" />
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-obsidian/10 bg-bone">
        <div className="container-x flex items-center justify-between py-3.5">
          <div className="h-4 w-24 animate-pulse bg-obsidian/10" />
          <div className="h-8 w-28 animate-pulse bg-obsidian/10" />
        </div>
      </div>

      <section className="bg-bone pb-24 pt-10">
        <div className="container-x grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
          {CARDS.map((card) => (
            <div key={card}>
              <div className="aspect-[4/5] animate-pulse bg-bone-200" />
              <div className="mt-4 h-3 w-3/4 animate-pulse bg-obsidian/10" />
              <div className="mt-2 h-3 w-1/2 animate-pulse bg-obsidian/10" />
              <div className="mt-3 h-3 w-12 animate-pulse bg-obsidian/10" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
