import { useEffect } from 'react';
import { X, CalendarCheck } from 'lucide-react';
import type { GalleryWork } from '../data/fleuroadData';
import { FloralImage } from './FloralImage';

interface GalleryLightboxProps {
  work: GalleryWork | null;
  onClose: () => void;
  onReserveWork: (work: GalleryWork) => void;
}

export function GalleryLightbox({
  work,
  onClose,
  onReserveWork,
}: GalleryLightboxProps) {
  useEffect(() => {
    if (!work) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [work, onClose]);

  if (!work) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-charcoal/85 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full max-h-[90dvh] overflow-y-auto bg-cream rounded-2xl sm:rounded-3xl shadow-2xl border border-taupe"
      >
        <button
          type="button"
          aria-label="확대 보기 닫기"
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-11 h-11 rounded-full bg-charcoal/70 hover:bg-charcoal text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-sand aspect-[4/3] sm:aspect-[16/11] max-h-[46dvh] w-full overflow-hidden">
          <FloralImage
            src={work.image}
            alt={work.title}
            fallbackTitle={work.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-sage tracking-wider uppercase">
              {work.categoryLabel}
            </p>
            <h3
              id="lightbox-title"
              className="font-serif-kr text-lg sm:text-2xl font-medium text-wood"
            >
              {work.title}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal/75">{work.floralNotes}</p>
          </div>

          <button
            type="button"
            onClick={() => onReserveWork(work)}
            className="w-full sm:w-auto min-h-[46px] px-5 py-3 rounded-full bg-wood hover:bg-wood-dark text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>이 스타일로 예약하기</span>
          </button>
        </div>
      </div>
    </div>
  );
}
