import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PageRoute, ROUTE_PATHS } from '../types/routing';

interface HeaderProps {
  entranceStarted: boolean;
  currentRoute: PageRoute;
  quoteCount: number;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: Array<{ route: PageRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'demos', label: 'Test Tools' },
  { route: 'pricing', label: 'Pricing' },
  { route: 'packages', label: 'Packages' },
  { route: 'terms', label: 'Terms' },
];

export function Header({ entranceStarted, currentRoute, quoteCount, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const logoRef = useRef<HTMLAnchorElement | null>(null);
  const navItemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentRoute]);

  // Tidewell-style entrance choreography: logo fade -> staggered links rise -> right-edge CTA wipe
  useEffect(() => {
    if (!entranceStarted || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    if (logoRef.current) {
      gsap.fromTo(
        logoRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.35, delay: 0.08, ease: 'power3.out' }
      );
    }

    const links = navItemRefs.current.filter(Boolean);
    if (links.length > 0) {
      gsap.fromTo(
        links,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          delay: 0.14,
          stagger: 0.035,
          ease: 'power3.out',
        }
      );
    }

    if (ctaRef.current) {
      gsap.fromTo(
        ctaRef.current,
        { clipPath: 'inset(0 0 0 100% round 12px)' },
        {
          clipPath: 'inset(0 0 0 0 round 12px)',
          duration: 0.34,
          delay: 0.18,
          ease: 'power3.out',
        }
      );
    }
  }, [entranceStarted]);

  const handleLinkClick = (e: React.MouseEvent, route: PageRoute) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
      }}
    >
      {/* Subtle top veil only after scrolling down so open hero canvas stays completely pure */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          scrolled
            ? 'opacity-100 bg-[#F1ECEA]/86 backdrop-blur-md border-b border-[#1F2430]/[0.06]'
            : 'opacity-0'
        }`}
      />

      <div className="relative mx-auto w-full h-[64px] sm:h-[74px] lg:h-[86px] px-4 sm:px-7 lg:px-[40px] flex items-center justify-between gap-4">
        {/* Left: Brand Emblem Mark */}
        <a
          ref={logoRef}
          href={ROUTE_PATHS.home}
          onClick={(e) => handleLinkClick(e, 'home')}
          aria-label="X.MAX home"
          className="pointer-events-auto group flex items-center shrink-0 select-none py-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F2430]"
        >
          <img
            src="/assets/aistudio/Logo_77124c01.png"
            alt="X.MAX"
            className="h-[38px] w-[38px] sm:h-[42px] sm:w-[42px] lg:h-[46px] lg:w-[46px] object-contain transition-transform duration-300 ease-out group-hover:scale-[1.06]"
          />
        </a>

        {/* Center: Flat Editorial Typographic Links */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden md:flex items-center gap-[24px] lg:gap-[30px]"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive = currentRoute === item.route;
            return (
              <a
                key={item.route}
                ref={(el) => {
                  navItemRefs.current[idx] = el;
                }}
                href={ROUTE_PATHS[item.route]}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-[15px] tracking-[-0.005em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F2430] ${
                  isActive
                    ? 'font-medium text-[#1F2430]'
                    : 'font-normal text-[#938B90] hover:text-[#1F2430]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="header-active-dot"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 -bottom-[4px] w-[4px] h-[4px] rounded-full bg-[#ff5512]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Dark Pill CTA Button + Minimal Mobile Menu Button */}
        <div ref={mobileMenuRef} className="pointer-events-auto relative flex items-center gap-2 shrink-0">
          <button
            ref={ctaRef}
            type="button"
            onClick={() => onNavigate('quote')}
            className={`group inline-flex items-center gap-2 h-[40px] sm:h-[42px] pl-[18px] pr-[15px] sm:pl-[20px] sm:pr-[16px] rounded-[12px] text-[14px] sm:text-[15px] font-medium tracking-[-0.005em] whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F2430] tabular-nums ${
              currentRoute === 'quote'
                ? 'bg-[#ff5512] text-white hover:bg-[#e5490b]'
                : 'bg-[#1F2430] text-[#F1ECEA] hover:bg-[#2E3546]'
            }`}
          >
            <span>{quoteCount > 0 ? `Quote (${quoteCount})` : 'Build Quote'}</span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Mobile Drawer Trigger (<768px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden flex items-center justify-center w-[40px] h-[40px] rounded-[12px] border border-[#1F2430]/12 bg-white/65 backdrop-blur-md text-[#1F2430] hover:bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F2430]"
          >
            {mobileMenuOpen ? (
              <X className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Menu className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          {/* Clean Editorial Mobile Menu Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="md:hidden absolute right-0 top-[calc(100%+10px)] w-[265px] max-w-[calc(100vw-32px)] rounded-[14px] bg-[#F1ECEA]/96 backdrop-blur-xl border border-[#1F2430]/12 shadow-[0_24px_60px_rgba(31,36,48,0.16)] p-2 text-[14px] text-[#1F2430]"
              >
                <div className="px-3 py-1.5 text-[10.5px] font-mono uppercase tracking-wider text-[#938B90] border-b border-[#1F2430]/8 mb-1">
                  Navigation
                </div>
                {(
                  [
                    { route: 'home', label: '01. Home' },
                    { route: 'demos', label: '02. Test Tools' },
                    { route: 'pricing', label: '03. Pricing' },
                    { route: 'packages', label: '04. Packages' },
                    { route: 'terms', label: '05. Terms' },
                    { route: 'quote', label: '06. Build Quote' },
                  ] as const
                ).map((entry) => {
                  const active = currentRoute === entry.route;
                  return (
                    <a
                      key={entry.route}
                      href={ROUTE_PATHS[entry.route]}
                      onClick={(e) => handleLinkClick(e, entry.route)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-[10px] transition-colors ${
                        active
                          ? 'bg-[#1F2430] text-[#F1ECEA] font-medium'
                          : 'hover:bg-white/70 text-[#1F2430]/85'
                      }`}
                    >
                      <span>{entry.label}</span>
                      {active && <ArrowUpRight className="w-3.5 h-3.5 text-[#ff5512]" aria-hidden="true" />}
                    </a>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
