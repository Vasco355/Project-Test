import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { getPaginationRange } from '../utils/ideas';

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  lastPage,
  disabled = false,
  onPageChange,
}: PaginationProps) {
  if (lastPage <= 1) {
    return null;
  }

  const pages = getPaginationRange(currentPage, lastPage);
  const canPrev = currentPage > 1 && !disabled;
  const canNext = currentPage < lastPage && !disabled;

  const iconButtonClass = (enabled: boolean) =>
    `inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6600] ${
      enabled
        ? 'text-[#1F242B] hover:bg-slate-100 cursor-pointer'
        : 'text-slate-300 cursor-not-allowed'
    }`;

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 md:mt-14 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5"
    >
      <button
        type="button"
        onClick={() => onPageChange(1)}
        disabled={!canPrev}
        aria-label="First page"
        className={iconButtonClass(canPrev)}
      >
        <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!canPrev}
        aria-label="Previous page"
        className={iconButtonClass(canPrev)}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {pages.map((entry, idx) => {
        if (entry === 'ellipsis') {
          return (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="inline-flex h-10 w-8 items-center justify-center text-sm font-medium text-slate-400 select-none"
            >
              …
            </span>
          );
        }

        const isActive = entry === currentPage;
        return (
          <button
            key={entry}
            type="button"
            onClick={() => onPageChange(entry)}
            disabled={disabled || isActive}
            aria-label={`Page ${entry}`}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex h-10 min-w-[40px] px-2.5 items-center justify-center rounded-lg text-[14px] tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6600] ${
              isActive
                ? 'bg-[#FF6600] text-white font-semibold shadow-sm'
                : 'text-[#1F242B] font-medium hover:bg-slate-100 cursor-pointer'
            }`}
          >
            {entry}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!canNext}
        aria-label="Next page"
        className={iconButtonClass(canNext)}
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onPageChange(lastPage)}
        disabled={!canNext}
        aria-label="Last page"
        className={iconButtonClass(canNext)}
      >
        <ChevronsRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
