import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { IdeasView } from './components/IdeasView';
import { SectionPages } from './components/SectionPages';
import type { NavPageKey } from './types/idea';
import { NAV_ITEMS, resolvePageFromPath } from './utils/ideas';

export default function App() {
  const [activePage, setActivePage] = useState<NavPageKey>(() =>
    typeof window !== 'undefined' ? resolvePageFromPath(window.location.pathname) : 'ideas',
  );

  useEffect(() => {
    const handlePopState = () => {
      setActivePage(resolvePageFromPath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const current = NAV_ITEMS.find((item) => item.key === activePage);
    document.title = current ? `${current.label} | Suitmedia` : 'Ideas | Suitmedia';
  }, [activePage]);

  const handleNavigate = useCallback((page: NavPageKey, path: string) => {
    setActivePage(page);
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1F2937]">
      <Header activePage={activePage} onNavigate={handleNavigate} />
      <main className="flex-1">
        {activePage === 'ideas' ? (
          <IdeasView />
        ) : (
          <SectionPages
            page={activePage}
            onNavigateIdeas={() => handleNavigate('ideas', '/ideas')}
          />
        )}
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
