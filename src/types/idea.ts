export type SortOrder = '-published_at' | 'published_at';
export type PageSize = 10 | 20 | 50;
export type NavPageKey = 'work' | 'about' | 'services' | 'ideas' | 'careers' | 'contact';

export interface IdeaImage {
  id: number;
  mime: string;
  file_name: string;
  url: string;
  proxy_url: string;
}

export interface IdeaItem {
  id: number;
  slug: string;
  title: string;
  content: string;
  published_at: string;
  small_image: IdeaImage[];
  medium_image: IdeaImage[];
}

export interface IdeasMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
}

export interface IdeasApiResponse {
  data: IdeaItem[];
  meta: IdeasMeta;
}

export interface IdeasQueryState {
  page: number;
  size: PageSize;
  sort: SortOrder;
}

export interface NavItem {
  key: NavPageKey;
  label: string;
  path: string;
}
