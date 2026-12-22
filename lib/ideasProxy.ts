export const UPSTREAM_API_BASE = 'https://suitmedia-backend.suitdev.com/api/ideas';
export const WORKING_ASSET_ORIGIN = 'https://suitmedia.static-assets.id';
export const ALLOWED_IMAGE_HOSTS = new Set([
  'suitmedia.static-assets.id',
  'assets.suitdev.com',
]);
export const ALLOWED_PAGE_SIZES = new Set([10, 20, 50]);
export const ALLOWED_SORTS = new Set(['-published_at', 'published_at']);

export interface RawIdeaImage {
  id: number;
  mime: string;
  file_name: string;
  url: string;
}

export interface RawIdeaItem {
  id: number;
  slug: string;
  title: string;
  content?: string;
  published_at: string;
  small_image?: RawIdeaImage[];
  medium_image?: RawIdeaImage[];
}

export interface RawApiResponse {
  data?: RawIdeaItem[];
  meta?: Record<string, unknown>;
}

export interface MappedIdeaImage {
  id: number;
  mime: string;
  file_name: string;
  url: string;
  proxy_url: string;
}

export interface MappedIdeaItem {
  id: number;
  slug: string;
  title: string;
  content: string;
  published_at: string;
  small_image: MappedIdeaImage[];
  medium_image: MappedIdeaImage[];
}

export function normalizeAssetUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (parsed.username || parsed.password || parsed.port) {
      return null;
    }
    if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname)) {
      return null;
    }
    if (!parsed.pathname.startsWith('/storage/')) {
      return null;
    }
    return `${WORKING_ASSET_ORIGIN}${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
}

export function mapImageList(images?: RawIdeaImage[]): MappedIdeaImage[] {
  if (!Array.isArray(images)) {
    return [];
  }
  const result: MappedIdeaImage[] = [];
  for (const img of images) {
    const normalized = normalizeAssetUrl(img?.url);
    if (normalized) {
      result.push({
        id: img.id,
        mime: img.mime,
        file_name: img.file_name,
        url: normalized,
        proxy_url: `/api/image?url=${encodeURIComponent(normalized)}`,
      });
    }
  }
  return result;
}

export function parseIdeaQueryParams(searchParams: URLSearchParams): {
  pageNumber: number;
  pageSize: number;
  sort: '-published_at' | 'published_at';
} {
  const rawPage = searchParams.get('page[number]') ?? searchParams.get('page') ?? '1';
  const parsedPage = Number.parseInt(rawPage, 10);
  const pageNumber = Number.isFinite(parsedPage) && parsedPage >= 1
    ? Math.min(parsedPage, 10000)
    : 1;

  const rawSize = searchParams.get('page[size]') ?? searchParams.get('size') ?? '10';
  const parsedSize = Number.parseInt(rawSize, 10);
  const pageSize = ALLOWED_PAGE_SIZES.has(parsedSize) ? parsedSize : 10;

  const rawSort = searchParams.get('sort') ?? '-published_at';
  const sort: '-published_at' | 'published_at' = ALLOWED_SORTS.has(rawSort)
    ? (rawSort as '-published_at' | 'published_at')
    : '-published_at';

  return { pageNumber, pageSize, sort };
}

export async function fetchIdeasFromUpstream(searchParams: URLSearchParams): Promise<{
  status: number;
  body: Record<string, unknown>;
}> {
  const { pageNumber, pageSize, sort } = parseIdeaQueryParams(searchParams);

  const upstreamUrl = new URL(UPSTREAM_API_BASE);
  upstreamUrl.searchParams.set('page[number]', String(pageNumber));
  upstreamUrl.searchParams.set('page[size]', String(pageSize));
  upstreamUrl.searchParams.append('append[]', 'small_image');
  upstreamUrl.searchParams.append('append[]', 'medium_image');
  upstreamUrl.searchParams.set('sort', sort);

  const upstreamRes = await fetch(upstreamUrl.toString(), {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });

  if (!upstreamRes.ok) {
    return {
      status: 502,
      body: {
        error: 'Upstream ideas service returned an unexpected status.',
        status: upstreamRes.status,
      },
    };
  }

  const payload = (await upstreamRes.json()) as RawApiResponse;
  const items: MappedIdeaItem[] = Array.isArray(payload.data)
    ? payload.data.map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        content: typeof item.content === 'string' ? item.content : '',
        published_at: item.published_at,
        small_image: mapImageList(item.small_image),
        medium_image: mapImageList(item.medium_image),
      }))
    : [];

  return {
    status: 200,
    body: {
      data: items,
      meta: payload.meta ?? {},
    },
  };
}

export async function fetchSafeImageFromUpstream(rawUrl: string): Promise<{
  status: number;
  contentType?: string;
  buffer?: Buffer;
  error?: string;
}> {
  const safeUrl = normalizeAssetUrl(rawUrl);
  if (!safeUrl) {
    return { status: 400, error: 'Invalid or disallowed image URL.' };
  }

  const upstreamRes = await fetch(safeUrl, {
    headers: {
      Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!upstreamRes.ok) {
    return { status: upstreamRes.status === 404 ? 404 : 502 };
  }

  const contentType = upstreamRes.headers.get('content-type') || '';
  if (!contentType.toLowerCase().startsWith('image/')) {
    return { status: 415 };
  }

  const buffer = Buffer.from(await upstreamRes.arrayBuffer());
  return { status: 200, contentType, buffer };
}
