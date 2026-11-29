'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  listPublicWebsiteContent,
  type DbWebsiteContentRecord,
} from './xmax-db';

interface QuoteCartContextValue {
  selectedPackageId: string | null;
  selectedServices: Record<string, number>;
  selectedAddons: Record<string, boolean>;
  quoteCount: number;
  contentOverrides: Record<string, DbWebsiteContentRecord>;
  setSelectedPackageId: React.Dispatch<React.SetStateAction<string | null>>;
  handleSelectPackage: (packageId: string | null) => void;
  handleUpdateServiceQty: (serviceId: string, delta: number) => void;
  handleToggleAddon: (addonId: string) => void;
  handleClearAll: () => void;
}

const QuoteCartContext = createContext<QuoteCartContextValue | null>(null);

export function QuoteCartProvider({ children }: { children: React.ReactNode }) {
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<Record<string, number>>({});
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>({});
  const [contentOverrides, setContentOverrides] = useState<Record<string, DbWebsiteContentRecord>>({});

  useEffect(() => {
    let active = true;
    listPublicWebsiteContent()
      .then((blocks) => {
        if (!active || !blocks.length) return;
        const map: Record<string, DbWebsiteContentRecord> = {};
        for (const blk of blocks) {
          map[blk.sectionKey] = blk;
        }
        setContentOverrides(map);
      })
      .catch(() => {
        // Storefront continues seamlessly with built-in copy
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateServiceQty = useCallback((serviceId: string, delta: number) => {
    setSelectedServices((prev) => {
      const nextQty = (prev[serviceId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[serviceId];
        return copy;
      }
      return { ...prev, [serviceId]: nextQty };
    });
  }, []);

  const handleSelectPackage = useCallback((packageId: string | null) => {
    setSelectedPackageId((prev) => (prev === packageId ? null : packageId));
  }, []);

  const handleToggleAddon = useCallback((addonId: string) => {
    setSelectedAddons((prev) => ({
      ...prev,
      [addonId]: !prev[addonId],
    }));
  }, []);

  const handleClearAll = useCallback(() => {
    setSelectedPackageId(null);
    setSelectedServices({});
    setSelectedAddons({});
  }, []);

  const quoteCount = useMemo(
    () =>
      (selectedPackageId ? 1 : 0) +
      Object.values(selectedServices).reduce((a, b) => a + b, 0) +
      Object.values(selectedAddons).filter(Boolean).length,
    [selectedPackageId, selectedServices, selectedAddons]
  );

  const value = useMemo(
    () => ({
      selectedPackageId,
      selectedServices,
      selectedAddons,
      quoteCount,
      contentOverrides,
      setSelectedPackageId,
      handleSelectPackage,
      handleUpdateServiceQty,
      handleToggleAddon,
      handleClearAll,
    }),
    [
      selectedPackageId,
      selectedServices,
      selectedAddons,
      quoteCount,
      contentOverrides,
      handleSelectPackage,
      handleUpdateServiceQty,
      handleToggleAddon,
      handleClearAll,
    ]
  );

  return <QuoteCartContext.Provider value={value}>{children}</QuoteCartContext.Provider>;
}

export function useQuoteCart() {
  const ctx = useContext(QuoteCartContext);
  if (!ctx) {
    throw new Error('useQuoteCart must be used within QuoteCartProvider');
  }
  return ctx;
}
