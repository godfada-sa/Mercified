import Link from "next/link";
import { Quote } from "lucide-react";

export default function AboutBand() {
  return (
    <section id="about" className="relative overflow-hidden bg-bone">
      <div className="container-x grid gap-10 py-14 sm:gap-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24 lg:py-28">
        <div>
          <p className="eyebrow text-obsidian/45">The standard</p>
          <h2 className="mt-4 font-display text-[10vw] font-extrabold uppercase leading-[0.88] tracking-[-0.035em] sm:mt-5 sm:text-5xl lg:text-[3.9rem]">
            Built with
            <br />
            clinicians.
            <br />
            <span className="text-obsidian/30">Not just for them.</span>
          </h2>

          <div className="mt-6 grid gap-5 text-sm leading-relaxed text-obsidian/60 sm:mt-8 sm:grid-cols-2 sm:gap-6">
            <p>
              Mercified began in a Manchester theatre recovery room, where a registrar kept
              stitching pockets into her own scrubs because nothing on the market carried a pen, a
              phone and a pair of shears without sagging.
            </p>
            <p>
              Today every pattern is prototyped on shift, wear-tested by a panel of 40 clinicians
              and cut in a single production house we visit twice a year. No seasonal churn. No
              compromises on the seams that matter.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/collections/all" className="btn-primary">
              Explore the collection
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-8">
          <div className="relative overflow-hidden bg-obsidian p-8 text-white">
            <Quote className="h-7 w-7 text-white/25" strokeWidth={1.2} />
            <blockquote className="mt-5 font-display text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
              “First set that survived a full week of nights without a single seam giving out.
              The pocket layout is genuinely designed by someone who works the floor.”
            </blockquote>
            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                  Dr. Amara Osei
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/40">
                  Emergency medicine · St. Mary's
                </p>
              </div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/35">Verified</span>
            </div>
          </div>

          <dl className="grid grid-cols-3 divide-x divide-obsidian/10 border-y border-obsidian/10 py-7">
            {[
              { value: "40+", label: "Clinician panel" },
              { value: "60", label: "Wash cycles" },
              { value: "4", label: "Core colourways" },
            ].map((stat) => (
              <div key={stat.label} className="px-4 first:pl-0 last:pr-0">
                <dt className="text-[9px] uppercase leading-tight tracking-[0.14em] text-obsidian/40">
                  {stat.label}
                </dt>
                <dd className="mt-2 font-display text-2xl font-bold tracking-tight">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
