import type { VisitorReview } from '../data/fleuroadData';

interface ReviewCardProps {
  review: VisitorReview;
  tabIndex?: number;
}

export function ReviewCard({ review, tabIndex = -1 }: ReviewCardProps) {
  const initial = review.author.slice(0, 1).toUpperCase();

  return (
    <article
      tabIndex={tabIndex}
      className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-taupe hover:border-wood/45 transition-colors flex flex-col justify-between gap-3.5 sm:gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
    >
      <div className="space-y-3 sm:space-y-4">
        {/* Author & Date Header */}
        <div className="flex items-start justify-between gap-2.5 sm:gap-3 pb-3 border-b border-taupe/60">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-sand border border-taupe/80 text-wood font-serif-kr font-semibold text-xs sm:text-sm flex items-center justify-center shrink-0"
            >
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-[15px] font-semibold text-wood tracking-tight leading-snug truncate">
                {review.author}
              </p>
              <p className="text-[11px] sm:text-xs text-charcoal/70 font-medium mt-0.5 tabular-nums truncate">
                <span>{review.date}</span>
                <span aria-hidden="true" className="mx-1.5 text-taupe">
                  |
                </span>
                <span>{review.visit}</span>
              </p>
            </div>
          </div>

          <span
            aria-label="별점 5점"
            className="text-amber-600 text-[11px] sm:text-xs font-bold tracking-wider shrink-0 pt-0.5"
          >
            ★★★★★
          </span>
        </div>

        {/* Review Body */}
        <p className="text-[13px] sm:text-sm text-charcoal/90 leading-[1.68]">
          "{review.text}"
        </p>
      </div>

      {/* Refined Badge Tags */}
      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-taupe/50">
        {review.tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center px-2.5 py-1 rounded-md bg-cream border border-taupe/90 text-wood text-[11px] font-medium leading-none"
          >
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}
