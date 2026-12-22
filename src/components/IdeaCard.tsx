import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { IdeaItem } from '../types/idea';
import { formatPublishedDate, getIdeaThumbnailUrl } from '../utils/ideas';

interface IdeaCardProps {
  idea: IdeaItem;
  onSelect: (idea: IdeaItem) => void;
}

export function IdeaCard({ idea, onSelect }: IdeaCardProps) {
  const primarySrc = getIdeaThumbnailUrl(idea);
  const directFallback = idea.medium_image?.[0]?.url || idea.small_image?.[0]?.url || null;
  const [imgSrc, setImgSrc] = useState<string | null>(primarySrc);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(!primarySrc);

  useEffect(() => {
    setImgSrc(primarySrc);
    setIsLoaded(false);
    setHasError(!primarySrc);
  }, [primarySrc]);

  const handleImageError = () => {
    // Fallback once from proxied URL to normalized direct CDN URL if needed
    if (imgSrc !== directFallback && directFallback) {
      setImgSrc(directFallback);
      return;
    }
    setHasError(true);
  };

  const formattedDate = formatPublishedDate(idea.published_at);

  return (
    <article className="group flex flex-col h-full overflow-hidden rounded-lg bg-white shadow-[0_6px_22px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(15,23,42,0.12)]">
      <button
        type="button"
        onClick={() => onSelect(idea)}
        className="flex flex-col h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6600] cursor-pointer"
      >
        {/* Consistent 4:3 thumbnail container across every card */}
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-slate-100">
          {!hasError && imgSrc ? (
            <>
              {!isLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 animate-pulse bg-slate-200/80"
                />
              )}
              <img
                src={imgSrc}
                alt={idea.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() => setIsLoaded(true)}
                onError={handleImageError}
                className={`h-full w-full object-cover object-center transition-all duration-300 group-hover:scale-[1.03] ${
                  isLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 px-4 text-center text-slate-400">
              <ImageOff className="h-7 w-7" aria-hidden="true" />
              <span className="text-xs font-medium text-slate-500">Preview unavailable</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col px-5 pt-5 pb-6">
          <time
            dateTime={idea.published_at}
            className="text-[12px] font-medium tracking-[0.04em] text-[#8E9299] tabular-nums"
          >
            {formattedDate}
          </time>
          <h2 className="mt-2 text-[17px] font-semibold leading-[1.42] text-[#1F242B] line-clamp-3 min-h-[calc(17px*1.42*3)] transition-colors duration-200 group-hover:text-[#FF6600]">
            {idea.title}
          </h2>
        </div>
      </button>
    </article>
  );
}
