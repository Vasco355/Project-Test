import { useEffect, useRef, useState } from 'react';

interface ParallaxBannerProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt?: string;
}

export function ParallaxBanner({
  title,
  subtitle,
  imageUrl,
  imageAlt = 'Creative brainstorming sketches backdrop',
}: ParallaxBannerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    let ticking = false;

    const updateParallax = () => {
      const section = sectionRef.current;
      const bg = bgRef.current;
      const text = textRef.current;

      if (section && bg && text) {
        const scrollY = Math.max(window.scrollY, 0);
        const bannerHeight = section.offsetHeight || 420;
        const clamped = Math.min(scrollY, bannerHeight * 1.4);

        // Distinct scroll velocities for layered parallax depth
        bg.style.transform = `translate3d(0, ${clamped * 0.42}px, 0) scale(1.1)`;
        text.style.transform = `translate3d(0, ${clamped * 0.2}px, 0)`;
        const opacity = Math.max(0.15, 1 - clamped / (bannerHeight * 0.9));
        text.style.opacity = String(opacity);
      }
      ticking = false;
    };

    const handleScroll = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full pt-16 md:pt-[72px] overflow-hidden bg-white"
    >
      <div className="banner-slant relative h-[320px] sm:h-[380px] md:h-[440px] w-full overflow-hidden bg-[#3f4246]">
        {/* Parallax Background Image Layer (CMS-swappable without manual slanted cropping) */}
        <div
          ref={bgRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0) scale(1.1)' }}
        >
          {!imageFailed ? (
            <img
              src={imageUrl}
              alt={imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#34383d] via-[#4a4e54] to-[#2d3034]" />
          )}
          {/* Measured scrim to guarantee crisp contrast for white headline overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/55" />
        </div>

        {/* Parallax Foreground Typography Layer */}
        <div
          ref={textRef}
          className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 pb-10 text-center will-change-transform"
        >
          <h1
            className="text-4xl sm:text-5xl md:text-[54px] font-medium tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
            style={{ textWrap: 'balance' }}
          >
            {title}
          </h1>
          <p className="mt-2 text-base sm:text-lg md:text-[20px] font-normal text-white/95 max-w-2xl drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
