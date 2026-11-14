import { useState } from 'react';
import { Flower2 } from 'lucide-react';

interface FloralImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function FloralImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'FLEUROAD',
}: FloralImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sand via-cream to-taupe/60 text-wood/70 p-6 text-center ${className}`}
      >
        <Flower2 className="w-8 h-8 mb-2 text-sage" strokeWidth={1.5} />
        <span className="font-display text-lg tracking-[0.15em] text-wood">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
