import { AlertCircle, ChevronDown, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { IdeaItem, IdeasApiResponse, IdeasMeta, IdeasQueryState, PageSize, SortOrder } from '../types/idea';
import {
  ALLOWED_PAGE_SIZES,
  SORT_OPTIONS,
  parseInitialIdeasState,
  persistIdeasState,
} from '../utils/ideas';
import { IdeaCard } from './IdeaCard';
import { IdeaModal } from './IdeaModal';
import { Pagination } from './Pagination';
import { ParallaxBanner } from './ParallaxBanner';

const IDEAS_BANNER_IMAGE = '/src/assets/images/ideas_banner_bg_1797945761016.jpg';

const DEFAULT_META: IdeasMeta = {
  current_page: 1,
  from: null,
  last_page: 1,
  per_page: 10,
  to: null,
  total: 0,
};

function CardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white shadow-[0_6px_22px_rgba(15,23,42,0.06)]">
      <div className="aspect-[4/3] w-full animate-pulse bg-slate-200/80" />
      <div className="px-5 pt-5 pb-6 space-y-2.5">
        <div className="h-3 w-28 animate-pulse rounded bg-slate-200/80" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200/80" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200/80" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200/80" />
      </div>
    </div>
  );
}

export function IdeasView() {
  const [queryState, setQueryState] = useState<IdeasQueryState>(() => parseInitialIdeasState());
  const [items, setItems] = useState<IdeaItem[]>([]);
  const [meta, setMeta] = useState<IdeasMeta>(DEFAULT_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [selectedIdea, setSelectedIdea] = useState<IdeaItem | null>(null);
  const listTopRef = useRef<HTMLDivElement>(null);

  // Persist state in both URL query params and localStorage so refreshes preserve view
  useEffect(() => {
    persistIdeasState(queryState, true);
  }, [queryState]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadIdeas() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('page[number]', String(queryState.page));
        params.set('page[size]', String(queryState.size));
        params.append('append[]', 'small_image');
        params.append('append[]', 'medium_image');
        params.set('sort', queryState.sort);

        const response = await fetch(`/api/ideas?${params.toString()}`, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Could not load ideas right now. Please try again.');
        }

        const payload = (await response.json()) as IdeasApiResponse;
        const nextItems = Array.isArray(payload.data) ? payload.data : [];
        const nextMeta: IdeasMeta = {
          current_page: Number(payload.meta?.current_page) || queryState.page,
          from: typeof payload.meta?.from === 'number' ? payload.meta.from : null,
          last_page: Math.max(1, Number(payload.meta?.last_page) || 1),
          per_page: Number(payload.meta?.per_page) || queryState.size,
          to: typeof payload.meta?.to === 'number' ? payload.meta.to : null,
          total: Number(payload.meta?.total) || 0,
        };

        // Clamp page automatically if URL/saved page exceeds current last_page
        if (nextMeta.total > 0 && queryState.page > nextMeta.last_page) {
          setQueryState((prev) => ({ ...prev, page: nextMeta.last_page }));
          return;
        }

        setItems(nextItems);
        setMeta(nextMeta);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred while loading posts.',
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadIdeas();
    return () => controller.abort();
  }, [queryState.page, queryState.size, queryState.sort, retryCount]);

  const scrollToListTop = useCallback(() => {
    const el = listTopRef.current;
    if (!el) {
      return;
    }
    const targetTop = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  }, []);

  const handlePageSizeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextSize = Number.parseInt(event.target.value, 10) as PageSize;
    if (!ALLOWED_PAGE_SIZES.includes(nextSize)) {
      return;
    }
    setQueryState((prev) => ({
      ...prev,
      size: nextSize,
      page: 1,
    }));
  };

  const handleSortChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextSort = event.target.value as SortOrder;
    if (nextSort !== '-published_at' && nextSort !== 'published_at') {
      return;
    }
    setQueryState((prev) => ({
      ...prev,
      sort: nextSort,
      page: 1,
    }));
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === queryState.page || nextPage < 1 || nextPage > meta.last_page) {
      return;
    }
    setQueryState((prev) => ({ ...prev, page: nextPage }));
    scrollToListTop();
  };

  const displayFrom =
    meta.from ?? (items.length > 0 ? (queryState.page - 1) * queryState.size + 1 : 0);
  const displayTo =
    meta.to ?? (items.length > 0 ? displayFrom + items.length - 1 : 0);

  return (
    <>
      <ParallaxBanner
        title="Ideas"
        subtitle="Where all our great things begin"
        imageUrl={IDEAS_BANNER_IMAGE}
        imageAlt="Hand-drawn creative concept sketches on a dark charcoal surface"
      />

      <section
        ref={listTopRef}
        className="mx-auto max-w-[1200px] px-6 md:px-8 pt-10 md:pt-14 pb-20 md:pb-24"
      >
        {/* Status & Filter Controls Row */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-[#374151] tabular-nums">
            {loading && meta.total === 0 ? (
              'Loading posts…'
            ) : meta.total > 0 ? (
              <>
                Showing <span className="font-medium text-[#1F242B]">{displayFrom}</span> -{' '}
                <span className="font-medium text-[#1F242B]">{displayTo}</span> of{' '}
                <span className="font-medium text-[#1F242B]">{meta.total}</span>
              </>
            ) : (
              'Showing 0 of 0'
            )}
          </p>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <label className="inline-flex items-center gap-3 text-[15px] text-[#374151]">
              <span className="whitespace-nowrap">Show per page:</span>
              <span className="relative inline-flex items-center">
                <select
                  value={queryState.size}
                  onChange={handlePageSizeChange}
                  aria-label="Show per page"
                  className="h-10 min-w-[116px] appearance-none rounded-full border border-[#D1D5DB] bg-white pl-4 pr-10 text-[15px] font-medium text-[#1F242B] tabular-nums transition-colors hover:border-[#9CA3AF] focus:border-[#FF6600] focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 cursor-pointer"
                >
                  {ALLOWED_PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#4B5563]"
                  aria-hidden="true"
                />
              </span>
            </label>

            <label className="inline-flex items-center gap-3 text-[15px] text-[#374151]">
              <span className="whitespace-nowrap">Sort by:</span>
              <span className="relative inline-flex items-center">
                <select
                  value={queryState.sort}
                  onChange={handleSortChange}
                  aria-label="Sort by"
                  className="h-10 min-w-[138px] appearance-none rounded-full border border-[#D1D5DB] bg-white pl-4 pr-10 text-[15px] font-medium text-[#1F242B] transition-colors hover:border-[#9CA3AF] focus:border-[#FF6600] focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 cursor-pointer"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#4B5563]"
                  aria-hidden="true"
                />
              </span>
            </label>
          </div>
        </div>

        {/* Error State */}
        {error && !loading && (
          <div
            role="alert"
            className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-red-900"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setRetryCount((prev) => prev + 1)}
              className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-lg bg-[#FF6600] px-4 py-2 text-sm font-medium text-white hover:bg-[#E55B00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div
            aria-busy="true"
            aria-label="Loading ideas"
            className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {Array.from({ length: Math.min(queryState.size, 12) }).map((_, index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && items.length === 0 && (
          <div className="mt-12 rounded-xl border border-slate-200 bg-slate-50/60 px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-[#1F242B]">No posts found</h2>
            <p className="mt-2 text-sm text-slate-600">
              Try returning to the first page or switching the sort order.
            </p>
            <button
              type="button"
              onClick={() => setQueryState({ page: 1, size: 10, sort: '-published_at' })}
              className="mt-5 inline-flex items-center rounded-lg bg-[#FF6600] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#E55B00] transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* 4-Column Card Grid */}
        {!loading && !error && items.length > 0 && (
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} onSelect={setSelectedIdea} />
            ))}
          </div>
        )}

        {/* Centered Pagination */}
        {!error && meta.total > 0 && (
          <Pagination
            currentPage={meta.current_page}
            lastPage={meta.last_page}
            disabled={loading}
            onPageChange={handlePageChange}
          />
        )}
      </section>

      <IdeaModal idea={selectedIdea} onClose={() => setSelectedIdea(null)} />
    </>
  );
}
