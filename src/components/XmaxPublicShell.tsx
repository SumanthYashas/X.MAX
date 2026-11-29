'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MotionConfig, motion } from 'motion/react';
import { Loader } from './Loader';
import { Header } from './Header';
import { HeroKeychain } from './HeroKeychain';
import { MarqueeTicker } from './MarqueeTicker';
import { TimelineStatement } from './TimelineStatement';
import { StudioProductionShowcase } from './StudioProductionShowcase';
import { HowWeWork } from './HowWeWork';
import { HomeDirectoryStrip } from './HomeDirectoryStrip';
import { ServiceRateCard } from './ServiceRateCard';
import { BundledPackages } from './BundledPackages';
import { TermsAndCharges } from './TermsAndCharges';
import { QuoteBuilder } from './QuoteBuilder';
import { Footer } from './Footer';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { WorkflowAppDemos } from './WorkflowAppDemos';
import {
  sendWatchHeartbeat,
  trackClick,
  trackPageView,
} from '../lib/analytics';
import { useQuoteCart } from '../lib/quote-cart-context';
import {
  PageRoute,
  ROUTE_PATHS,
  ROUTE_TITLES,
} from '../types/routing';

interface XmaxPublicShellProps {
  currentRoute: PageRoute;
}

export function XmaxPublicShell({ currentRoute }: XmaxPublicShellProps) {
  const router = useRouter();
  const [ready3D, setReady3D] = useState(false);
  const [entranceStarted, setEntranceStarted] = useState(currentRoute !== 'home');

  const {
    selectedPackageId,
    selectedServices,
    selectedAddons,
    quoteCount,
    setSelectedPackageId,
    handleSelectPackage,
    handleUpdateServiceQty,
    handleToggleAddon,
    handleClearAll,
  } = useQuoteCart();

  useEffect(() => {
    document.title = ROUTE_TITLES[currentRoute];
    trackPageView(ROUTE_PATHS[currentRoute], ROUTE_TITLES[currentRoute]);
  }, [currentRoute]);

  // Real foreground watch-time tracker
  useEffect(() => {
    const activeRoutePath = ROUTE_PATHS[currentRoute];
    let pendingSeconds = 0;

    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        pendingSeconds += 1;
        if (pendingSeconds >= 5) {
          const toSend = pendingSeconds;
          pendingSeconds = 0;
          sendWatchHeartbeat(activeRoutePath, toSend);
        }
      }
    }, 1000);

    const flush = (useBeacon: boolean) => {
      if (pendingSeconds > 0) {
        const toSend = pendingSeconds;
        pendingSeconds = 0;
        sendWatchHeartbeat(activeRoutePath, toSend, useBeacon);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush(true);
    };
    const onPageHide = () => flush(true);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      window.clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      flush(true);
    };
  }, [currentRoute]);

  // Global delegated click attribution across buttons, links, tabs & menus
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('button, a, [role="tab"], [role="menuitem"]') as HTMLElement | null;
      if (!interactive) return;
      const rawLabel =
        interactive.getAttribute('aria-label') ||
        interactive.getAttribute('title') ||
        interactive.textContent ||
        '';
      const cleaned = rawLabel.replace(/\s+/g, ' ').trim();
      if (!cleaned) return;
      const elemType =
        interactive.tagName.toLowerCase() === 'a'
          ? 'link'
          : interactive.getAttribute('role') || 'button';
      trackClick(cleaned, elemType, ROUTE_PATHS[currentRoute]);
    };

    document.addEventListener('click', onDocClick, true);
    return () => document.removeEventListener('click', onDocClick, true);
  }, [currentRoute]);

  const navigateTo = useCallback(
    (route: PageRoute) => {
      if (route === currentRoute) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      router.push(ROUTE_PATHS[route]);
    },
    [currentRoute, router]
  );

  const handleReady3D = useCallback(() => {
    setReady3D(true);
  }, []);

  const handleStartExit = useCallback(() => {
    setEntranceStarted(true);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-[#f4f7fb] text-[#111418]">
        {currentRoute === 'home' && (
          <Loader
            ready3D={ready3D}
            skip3DWait={false}
            onStartExit={handleStartExit}
          />
        )}

        <Header
          entranceStarted={entranceStarted}
          currentRoute={currentRoute}
          quoteCount={quoteCount}
          onNavigate={navigateTo}
        />

        <main className="flex-1">
          {currentRoute === 'home' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              <HeroKeychain
                entranceStarted={entranceStarted}
                onReady3D={handleReady3D}
                onExploreClick={() => navigateTo('pricing')}
              />
              <MarqueeTicker />
              <TimelineStatement />
              <StudioProductionShowcase onNavigate={navigateTo} />
              <HowWeWork onNavigate={navigateTo} />
              <HomeDirectoryStrip onNavigate={navigateTo} />
            </motion.div>
          )}

          {currentRoute === 'pricing' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <ServiceRateCard
                selectedServices={selectedServices}
                onUpdateServiceQty={handleUpdateServiceQty}
                onJumpToQuote={() => navigateTo('quote')}
                onNavigate={navigateTo}
              />
            </motion.div>
          )}

          {currentRoute === 'packages' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <BundledPackages
                selectedPackageId={selectedPackageId}
                onSelectPackage={handleSelectPackage}
                onNavigate={navigateTo}
              />
            </motion.div>
          )}

          {currentRoute === 'terms' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <TermsAndCharges
                selectedAddons={selectedAddons}
                onToggleAddon={handleToggleAddon}
                onNavigate={navigateTo}
              />
            </motion.div>
          )}

          {currentRoute === 'quote' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <QuoteBuilder
                selectedPackageId={selectedPackageId}
                selectedServices={selectedServices}
                selectedAddons={selectedAddons}
                onSelectPackage={setSelectedPackageId}
                onUpdateServiceQty={handleUpdateServiceQty}
                onToggleAddon={handleToggleAddon}
                onClearAll={handleClearAll}
                onNavigate={navigateTo}
              />
            </motion.div>
          )}

          {currentRoute === 'analytics' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <AnalyticsDashboard onNavigate={navigateTo} />
            </motion.div>
          )}

          {currentRoute === 'demos' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <WorkflowAppDemos onNavigate={navigateTo} />
            </motion.div>
          )}
        </main>

        <Footer onNavigate={navigateTo} />
      </div>
    </MotionConfig>
  );
}
