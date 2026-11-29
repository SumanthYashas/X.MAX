'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Laptop,
  Lock,
  Maximize2,
  Minimize2,
  Search,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PORTFOLIO_CATEGORIES,
  PortfolioIndustryFilter,
  PortfolioSortTab,
  WEBSITE_PORTFOLIO_20,
} from '../data/websitePortfolio20';
import { PageRoute } from '../types/routing';
import {
  GalleryCardThumbnail,
  LiveWebsiteRenderer,
  ResponsiveDevice,
} from './LiveWebsiteEngines';

interface WebsitePortfolioShowcaseProps {
  onNavigate: (route: PageRoute) => void;
}

export function WebsitePortfolioShowcase({ onNavigate }: WebsitePortfolioShowcaseProps) {
  const [sortTab, setSortTab] = useState<PortfolioSortTab>('featured');
  const [industryFilter, setIndustryFilter] = useState<PortfolioIndustryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openSiteIndex, setOpenSiteIndex] = useState<number | null>(null);
  const [deviceViewport, setDeviceViewport] = useState<ResponsiveDevice>('desktop');
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  const modalStageRef = useRef<HTMLDivElement>(null);

  const displayedSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = WEBSITE_PORTFOLIO_20.filter((site) => {
      const catOk = industryFilter === 'all' || site.industryCategory === industryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        site.showcaseTitle.toLowerCase().includes(q) ||
        site.brandName.toLowerCase().includes(q) ||
        site.businessType.toLowerCase().includes(q) ||
        site.industryLabel.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q)
      );
    });

    if (sortTab === 'popular') {
      return [...filtered].sort((a, b) => b.popularityScore - a.popularityScore);
    }
    if (sortTab === 'recent') {
      return [...filtered].sort((a, b) => b.recentOrder - a.recentOrder);
    }
    return [...filtered].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [industryFilter, searchQuery, sortTab]);

  const activeSite =
    openSiteIndex !== null ? WEBSITE_PORTFOLIO_20[openSiteIndex] ?? WEBSITE_PORTFOLIO_20[0] : null;

  const openFullscreenById = (siteId: string) => {
    const idx = WEBSITE_PORTFOLIO_20.findIndex((s) => s.id === siteId);
    if (idx !== -1) {
      setOpenSiteIndex(idx);
      setDeviceViewport('desktop');
    }
  };

  const closeFullscreenModal = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setOpenSiteIndex(null);
  };

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement && modalStageRef.current) {
        await modalStageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback safely when embedded sandbox restricts native fullscreen API;
      // fixed inset-0 theater already spans 100vw x 100vh.
    }
  };

  const goPrev = () => {
    setOpenSiteIndex((prev) =>
      prev === null ? 0 : (prev - 1 + WEBSITE_PORTFOLIO_20.length) % WEBSITE_PORTFOLIO_20.length
    );
  };

  const goNext = () => {
    setOpenSiteIndex((prev) =>
      prev === null ? 0 : (prev + 1) % WEBSITE_PORTFOLIO_20.length
    );
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (openSiteIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        setOpenSiteIndex(null);
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openSiteIndex]);

  return (
    <div className="space-y-5">
      {/* =====================================================================
          GALLERY HEADER & FILTER RAIL (Matches Showcase Reference Aesthetics)
      ===================================================================== */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-4 border-b border-white/10">
        {/* Left Sort Segmented Control: Featured / Popular / Recent */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-[12px] bg-[#141418] border border-white/10">
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'popular', label: 'Popular' },
                { id: 'recent', label: 'Recent' },
              ] as const
            ).map((tab) => {
              const active = sortTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSortTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-[9px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#26262e] text-white shadow-xs'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Category Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {PORTFOLIO_CATEGORIES.map((cat) => {
              const active = industryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setIndustryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-[9px] text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#C50022] text-white'
                      : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Search + Clear All */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-white/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 20 businesses..."
              aria-label="Search 20 business website designs"
              className="w-full sm:w-[190px] pl-8 pr-7 py-1.5 rounded-[9px] bg-[#141418] border border-white/12 text-[12px] text-white placeholder:text-white/40 focus:border-[#C50022] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {(industryFilter !== 'all' || searchQuery !== '' || sortTab !== 'featured') && (
            <button
              type="button"
              onClick={() => {
                setIndustryFilter('all');
                setSearchQuery('');
                setSortTab('featured');
              }}
              className="px-3 py-1.5 rounded-[9px] text-[12px] text-white/65 hover:text-white border border-white/12 hover:bg-white/5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          20-WEBSITE CLEAN VISUAL GALLERY GRID
      ===================================================================== */}
      {displayedSites.length === 0 ? (
        <div className="py-16 text-center rounded-[16px] border border-white/10 bg-white/[0.02]">
          <p className="text-[15px] font-medium text-white">No matching website template found.</p>
          <p className="mt-1 text-[13px] text-white/55">
            Reset filters to view all 20 interactive client website designs.
          </p>
          <button
            type="button"
            onClick={() => {
              setIndustryFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-[9px] bg-[#C50022] text-white text-[12.5px] font-semibold cursor-pointer hover:bg-[#A3001C]"
          >
            Show All 20 Websites
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {displayedSites.map((site) => (
            <div key={site.id} className="group flex flex-col gap-2.5">
              {/* Pure Visual Rounded Card Canvas */}
              <button
                type="button"
                onClick={() => openFullscreenById(site.id)}
                className="relative w-full rounded-[14px] overflow-hidden border border-white/12 bg-[#141418] text-left cursor-pointer transition-all duration-200 group-hover:border-[#C50022]/80 group-hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C50022]"
              >
                <GalleryCardThumbnail site={site} />

                {/* Hover Launch Indicator */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] bg-[#000000]/90 text-white text-[11.5px] font-semibold border border-white/20 shadow-lg">
                    <Maximize2 className="w-3.5 h-3.5 text-[#C50022]" />
                    Open Fullscreen Website
                  </span>
                </div>
              </button>

              {/* Single Clean Caption Row Directly Under Thumbnail (Matches Reference UI) */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-baseline gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => openFullscreenById(site.id)}
                    className="text-[14px] font-semibold text-white hover:text-[#C50022] transition-colors truncate cursor-pointer"
                  >
                    {site.showcaseTitle}
                  </button>
                  <span className="text-[12px] text-white/45 truncate shrink-0">
                    {site.industryLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openFullscreenById(site.id)}
                  aria-label={`Open ${site.showcaseTitle} fullscreen`}
                  title="Open full-screen responsive demo"
                  className="p-1.5 rounded-[7px] text-white/50 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =====================================================================
          TRUE FULL-SCREEN CLIENT PRESENTATION VIEWPORT MODAL (100vw × 100vh)
      ===================================================================== */}
      <AnimatePresence>
        {activeSite && (
          <motion.div
            ref={modalStageRef}
            key="fullscreen-website-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[9999] bg-[#08080A] text-white flex flex-col w-screen h-screen overflow-hidden"
          >
            {/* Slim Top Control Chrome */}
            <div className="bg-[#000000] border-b border-white/12 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              {/* Left: Back + Current Business Info */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={closeFullscreenModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to 20</span>
                </button>

                <div className="hidden md:flex items-center gap-2 text-[12.5px]">
                  <span className="font-mono text-[#C50022] font-bold tabular-nums">
                    {activeSite.indexNumber} / 20
                  </span>
                  <span className="font-semibold text-white">{activeSite.brandName}</span>
                  <span className="text-white/45">· {activeSite.businessType}</span>
                </div>
              </div>

              {/* Center: Cycle 20 Sites + Responsive Frame Switcher */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous website"
                    className="p-1.5 rounded-[7px] bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <select
                    aria-label="Switch active client website"
                    value={activeSite.id}
                    onChange={(e) => openFullscreenById(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[7px] bg-[#121215] border border-white/20 text-white text-[12px] font-medium focus:border-[#C50022] focus:outline-none cursor-pointer max-w-[165px] sm:max-w-[230px]"
                  >
                    {WEBSITE_PORTFOLIO_20.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.indexNumber}. {s.brandName} — {s.showcaseTitle}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next website"
                    className="p-1.5 rounded-[7px] bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Responsive Device Switcher: Desktop / Tablet / Mobile */}
                <div className="inline-flex items-center p-0.5 rounded-[8px] bg-[#141418] border border-white/15">
                  {(
                    [
                      { id: 'desktop', icon: Laptop, label: 'Desktop' },
                      { id: 'tablet', icon: Tablet, label: 'Tablet' },
                      { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                    ] as const
                  ).map((vp) => {
                    const Icon = vp.icon;
                    const active = deviceViewport === vp.id;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setDeviceViewport(vp.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-[11.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active ? 'bg-[#C50022] text-white' : 'text-white/65 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden lg:inline">{vp.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Standalone Tab + Native Fullscreen + Quote CTA + Close */}
              <div className="flex items-center gap-2 shrink-0">
                {activeSite.liveDemoUrl && (
                  <a
                    href={activeSite.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open interactive build in standalone browser tab"
                    className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-[11.5px] font-medium whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Tab</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={toggleBrowserFullscreen}
                  title={isNativeFullscreen ? 'Exit Browser Fullscreen' : 'Expand True Fullscreen'}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-[11.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  {isNativeFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>Exit Full</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>True Fullscreen</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeFullscreenModal();
                    onNavigate('quote');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] bg-[#C50022] hover:bg-[#A3001C] text-white text-[12px] font-semibold whitespace-nowrap cursor-pointer"
                >
                  <span className="hidden sm:inline">Quote Similar</span>
                  <span className="sm:hidden">Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={closeFullscreenModal}
                  aria-label="Close fullscreen preview"
                  className="p-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Responsive Stage Canvas */}
            <div
              className={`flex-1 min-h-0 flex justify-center overflow-hidden ${
                deviceViewport === 'desktop' ? 'p-0' : 'p-3 sm:p-6 bg-[#0B0C10]'
              }`}
            >
              <div
                className={`flex flex-col h-full transition-all duration-300 w-full overflow-hidden ${
                  deviceViewport === 'mobile'
                    ? 'max-w-[390px] rounded-[24px] border-2 border-white/25 shadow-2xl'
                    : deviceViewport === 'tablet'
                    ? 'max-w-[768px] rounded-[16px] border border-white/20 shadow-2xl'
                    : 'max-w-full rounded-none border-0'
                }`}
              >
                {/* Realistic Browser URL Sub-bar when in Tablet/Mobile preview or sleek top strip */}
                <div className="bg-[#16181F] px-4 py-1.5 border-b border-white/10 flex items-center justify-between gap-3 text-[11px] text-white/60 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                    <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                    <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-black/45 border border-white/10 text-white/80 font-mono text-[10.5px] truncate">
                    <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                    <span className="truncate">https://{activeSite.domain}</span>
                  </div>
                  <span className="font-mono text-[10px] text-white/45 hidden sm:inline">
                    {activeSite.turnaround} · {activeSite.startingPackage}
                  </span>
                </div>

                {/* Full Interactive Scrollable Business Website */}
                <div className="flex-1 min-h-0">
                  <LiveWebsiteRenderer site={activeSite} viewport={deviceViewport} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
