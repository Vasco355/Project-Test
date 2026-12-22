import type { NavPageKey } from '../types/idea';
import { NAV_ITEMS } from '../utils/ideas';

interface FooterProps {
  onNavigate: (page: NavPageKey, path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 md:px-8 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-base font-bold tracking-tight text-[#1F242B]">suitmedia</span>
          <p className="mt-1 text-xs text-slate-500">
            © {new Date().getFullYear()} Suitmedia. All rights reserved.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 sm:gap-6">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.key}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.key, item.path);
              }}
              className="text-sm text-slate-600 hover:text-[#FF6600] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
