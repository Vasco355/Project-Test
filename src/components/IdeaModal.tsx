import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { IdeaItem } from '../types/idea';
import { formatPublishedDate, getIdeaThumbnailUrl, parseSafeArticleBlocks } from '../utils/ideas';

interface IdeaModalProps {
  idea: IdeaItem | null;
  onClose: () => void;
}

export function IdeaModal({ idea, onClose }: IdeaModalProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [idea?.id]);

  useEffect(() => {
    if (!idea) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [idea, onClose]);

  const blocks = useMemo(
    () => (idea ? parseSafeArticleBlocks(idea.content) : []),
    [idea],
  );

  if (!idea) {
    return null;
  }

  const imageUrl = getIdeaThumbnailUrl(idea);
  const formattedDate = formatPublishedDate(idea.published_at);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <time
            dateTime={idea.published_at}
            className="text-xs font-medium tracking-[0.04em] text-[#8E9299] tabular-nums"
          >
            {formattedDate}
          </time>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF6600]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
          <h2
            id="idea-modal-title"
            className="text-2xl sm:text-[28px] font-bold leading-snug text-[#1F242B]"
            style={{ textWrap: 'balance' }}
          >
            {idea.title}
          </h2>

          {imageUrl && !imageError && (
            <div className="mt-6 aspect-[16/9] w-full overflow-hidden rounded-lg bg-slate-100">
              <img
                src={imageUrl}
                alt={idea.title}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-slate-700">
            {blocks.length > 0 ? (
              blocks.map((block, index) => {
                if (block.type === 'heading') {
                  return (
                    <h3
                      key={index}
                      className="pt-2 text-lg font-semibold text-[#1F242B]"
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <ul key={index} className="list-disc pl-6 space-y-1.5">
                      {block.items.map((item, itemIndex) => (
                        <li key={itemIndex}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                return <p key={index}>{block.text}</p>;
              })
            ) : (
              <p className="text-slate-500">
                Full article text is currently unavailable for this post.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
