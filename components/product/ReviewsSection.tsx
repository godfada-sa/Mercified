import { Star } from "lucide-react";
import { formatDate } from "@/lib/utils";

type Review = {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: Date;
};

export default function ReviewsSection({
  reviews,
  rating,
}: {
  reviews: Review[];
  rating?: number;
}) {
  if (!reviews.length) return null;

  const average = rating ?? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));

  return (
    <section className="border-t border-obsidian/10 bg-bone py-20">
      <div className="container-x grid gap-14 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <div>
          <p className="eyebrow text-obsidian/45">Clinical feedback</p>
          <div className="mt-4 flex items-end gap-3">
            <span className="font-display text-6xl font-extrabold leading-none tracking-tight">
              {average.toFixed(1)}
            </span>
            <div className="pb-1">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={
                      star <= Math.round(average)
                        ? "h-3.5 w-3.5 fill-obsidian text-obsidian"
                        : "h-3.5 w-3.5 text-obsidian/25"
                    }
                  />
                ))}
              </div>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-obsidian/45">
                {reviews.length} verified {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {distribution.map((row) => (
              <div key={row.star} className="flex items-center gap-3">
                <span className="w-3 text-[10px] tabular text-obsidian/45">{row.star}</span>
                <div className="h-1 flex-1 bg-obsidian/10">
                  <div
                    className="h-full bg-obsidian"
                    style={{ width: `${(row.count / reviews.length) * 100}%` }}
                  />
                </div>
                <span className="w-5 text-right text-[10px] tabular text-obsidian/35">{row.count}</span>
              </div>
            ))}
          </div>
        </div>

        <ul className="divide-y divide-obsidian/10 border-t border-obsidian/10">
          {reviews.map((review) => (
            <li key={review.id} className="py-7 first:pt-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={
                          star <= review.rating
                            ? "h-3 w-3 fill-obsidian text-obsidian"
                            : "h-3 w-3 text-obsidian/20"
                        }
                      />
                    ))}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold uppercase tracking-[0.04em]">
                    {review.title}
                  </h3>
                </div>
                <span className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-obsidian/35">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-obsidian/60">{review.body}</p>
              <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-obsidian/40">
                {review.author} · Verified purchase
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
