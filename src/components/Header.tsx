import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { NavPageKey } from '../types/idea';
import { NAV_ITEMS } from '../utils/ideas';

interface HeaderProps {
  activePage: NavPageKey;
  onNavigate: (page: NavPageKey, path: string) => void;
}

function SuitmediaMark() {
  return (
    <span className="inline-flex items-center gap-0.5 select-none">
      <svg
        width="38"
        height="34"
        viewBox="0 0 42 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Left stylized droplet/wing */}
        <path
          d="M11.6 4.2C8.9 4.2 6.8 6.4 7.4 9.1C7.8 10.9 9.5 11.9 11.3 11.4C13.1 10.9 14.3 9.2 14.0 7.4C13.7 5.5 12.9 4.2 11.6 4.2Z"
          fill="#FFFFFF"
        />
        {/* Main sweeping Suitmedia wing shape */}
        <path
          d="M4.8 14.6C9.5 11.9 17.5 11.3 23.6 14.8C29.4 18.1 32.8 23.6 29.7 28.4C26.9 32.7 19.8 33.4 14.8 30.2C10.9 27.7 9.9 23.1 11.1 19.6C8.1 20.0 5.5 18.7 4.4 16.7C3.9 15.8 4.1 15.0 4.8 14.6Z"
          fill="#FFFFFF"
        />
        {/* Inner wordmark badge text */}
        <text
          x="19.5"
          y="25.6"
          textAnchor="middle"
          fill="#FF6600"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-0.03em"
        >
          suit
        </text>
      </svg>
      <span className="-ml-1.5 text-[21px] font-medium tracking-tight text-white whitespace-nowrap">
        media
      </span>
    </span>
  );
}

export function Header({ activePage, onNavigate }: HeaderProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = Math.max(window.scrollY, 0);
        const lastY = lastScrollYRef.current;
        const delta = currentY - lastY;

        setIsScrolled(currentY > 24);

        if (currentY <= 72) {
          setIsVisible(true);
        } else if (delta > 6) {
          setIsVisible(false);
          setMobileMenuOpen(false);
        } else if (delta < -6) {
          setIsVisible(true);
        }

        lastScrollYRef.current = currentY;
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    page: NavPageKey,
    path: string,
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(page, path);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out will-change-transform ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      } ${
        isScrolled
          ? 'bg-[#FF6600]/80 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.08)]'
          : 'bg-[#FF6600]'
      }`}
    >
      <div className="mx-auto flex h-16 md:h-[72px] max-w-[1200px] items-center justify-between gap-8 px-6 md:px-8">
        <a
          href="/ideas"
          onClick={(e) => handleLinkClick(e, 'ideas', '/ideas')}
          aria-label="Suitmedia Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <SuitmediaMark />
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = item.key === activePage;
            return (
              <a
                key={item.key}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.key, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-[15px] font-medium whitespace-nowrap shrink-0 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                  isActive ? 'text-white opacity-100' : 'text-white/90 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[3px] rounded-full bg-white transition-transform duration-200 origin-center ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md text-white hover:bg-white/15 transition-colors focus-visible:outline-2 focus-visible:outline-white shrink-0"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/20 bg-[#FF6600]/95 backdrop-blur-md px-6 py-3"
        >
          <div className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const isActive = item.key === activePage;
              return (
                <a
                  key={item.key}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.key, item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between py-3 text-[15px] font-medium whitespace-nowrap border-b border-white/15 last:border-b-0 ${
                    isActive ? 'text-white font-semibold' : 'text-white/85 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-[3px] w-6 rounded-full bg-white" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
