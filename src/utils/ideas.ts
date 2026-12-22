import type { IdeaItem, IdeasQueryState, NavItem, NavPageKey, PageSize, SortOrder } from '../types/idea';

export const ALLOWED_PAGE_SIZES: readonly PageSize[] = [10, 20, 50] as const;

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: '-published_at', label: 'Newest' },
  { value: 'published_at', label: 'Oldest' },
];

export const NAV_ITEMS: readonly NavItem[] = [
  { key: 'work', label: 'Work', path: '/work' },
  { key: 'about', label: 'About', path: '/about' },
  { key: 'services', label: 'Services', path: '/services' },
  { key: 'ideas', label: 'Ideas', path: '/ideas' },
  { key: 'careers', label: 'Careers', path: '/careers' },
  { key: 'contact', label: 'Contact', path: '/contact' },
];

const STORAGE_KEY = 'suitmedia_ideas_query_state_v1';

export function resolvePageFromPath(pathname: string): NavPageKey {
  const normalized = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  switch (normalized) {
    case '/work':
      return 'work';
    case '/about':
      return 'about';
    case '/services':
      return 'services';
    case '/careers':
      return 'careers';
    case '/contact':
      return 'contact';
    case '/':
    case '/ideas':
    default:
      return 'ideas';
  }
}

export function isValidPageSize(value: number): value is PageSize {
  return value === 10 || value === 20 || value === 50;
}

export function isValidSortOrder(value: string): value is SortOrder {
  return value === '-published_at' || value === 'published_at';
}

export function parseInitialIdeasState(): IdeasQueryState {
  const defaults: IdeasQueryState = {
    page: 1,
    size: 10,
    sort: '-published_at',
  };

  if (typeof window === 'undefined') {
    return defaults;
  }

  const params = new URLSearchParams(window.location.search);
  const urlPageRaw = params.get('page') ?? params.get('page[number]');
  const urlSizeRaw = params.get('size') ?? params.get('page[size]');
  const urlSortRaw = params.get('sort');

  const hasUrlState = Boolean(urlPageRaw || urlSizeRaw || urlSortRaw);

  if (hasUrlState) {
    const parsedPage = urlPageRaw ? Number.parseInt(urlPageRaw, 10) : defaults.page;
    const parsedSize = urlSizeRaw ? Number.parseInt(urlSizeRaw, 10) : defaults.size;
    return {
      page: Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : defaults.page,
      size: isValidPageSize(parsedSize) ? parsedSize : defaults.size,
      sort: urlSortRaw && isValidSortOrder(urlSortRaw) ? urlSortRaw : defaults.sort,
    };
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<IdeasQueryState>;
      const page = typeof parsed.page === 'number' && Number.isFinite(parsed.page) && parsed.page >= 1
        ? Math.floor(parsed.page)
        : defaults.page;
      const size = typeof parsed.size === 'number' && isValidPageSize(parsed.size)
        ? parsed.size
        : defaults.size;
      const sort = typeof parsed.sort === 'string' && isValidSortOrder(parsed.sort)
        ? parsed.sort
        : defaults.sort;
      return { page, size, sort };
    }
  } catch {
    // Ignore storage read errors in restricted browsing contexts
  }

  return defaults;
}

export function persistIdeasState(state: IdeasQueryState, syncUrl: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }

  if (syncUrl) {
    const params = new URLSearchParams(window.location.search);
    params.set('page', String(state.page));
    params.set('size', String(state.size));
    params.set('sort', state.sort);
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }
}

export function formatPublishedDate(rawDate: string): string {
  if (!rawDate) {
    return '';
  }
  const isoCandidate = rawDate.includes('T') ? rawDate : rawDate.replace(' ', 'T');
  const parsed = new Date(isoCandidate);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
    .format(parsed)
    .toUpperCase();
}

export function getIdeaThumbnailUrl(idea: IdeaItem): string | null {
  const medium = idea.medium_image?.[0];
  if (medium?.proxy_url) {
    return medium.proxy_url;
  }
  const small = idea.small_image?.[0];
  if (small?.proxy_url) {
    return small.proxy_url;
  }
  return medium?.url || small?.url || null;
}

export type ArticleBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

/**
 * Safely converts untrusted CMS HTML into plain structured text blocks
 * using DOMParser so no raw HTML is ever injected into the page.
 */
export function parseSafeArticleBlocks(html: string): ArticleBlock[] {
  if (!html || typeof window === 'undefined') {
    return [];
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const blocks: ArticleBlock[] = [];

  const children = Array.from(doc.body.children);
  if (children.length === 0) {
    const text = (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
    if (text) {
      blocks.push({ type: 'paragraph', text });
    }
    return blocks;
  }

  for (const el of children) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text) {
        blocks.push({ type: 'heading', text });
      }
    } else if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll('li'))
        .map((li) => (li.textContent || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      if (items.length > 0) {
        blocks.push({ type: 'list', items });
      }
    } else if (tag === 'p' || tag === 'blockquote' || tag === 'div') {
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text) {
        blocks.push({ type: 'paragraph', text });
      }
    }
  }

  return blocks;
}

export function getPaginationRange(currentPage: number, lastPage: number): Array<number | 'ellipsis'> {
  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, idx) => idx + 1);
  }

  const pages: Array<number | 'ellipsis'> = [];
  const delta = 1;
  const left = Math.max(2, currentPage - delta);
  const right = Math.min(lastPage - 1, currentPage + delta);

  pages.push(1);

  if (left > 2) {
    pages.push('ellipsis');
  }

  for (let i = left; i <= right; i += 1) {
    pages.push(i);
  }

  if (right < lastPage - 1) {
    pages.push('ellipsis');
  }

  pages.push(lastPage);

  return pages;
}
