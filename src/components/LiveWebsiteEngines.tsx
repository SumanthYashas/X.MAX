'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { BusinessWebsiteDesign, WebsiteCatalogItem } from '../data/websitePortfolio20';

export type ResponsiveDevice = 'desktop' | 'tablet' | 'mobile';

function getFontCls(fontStyle: BusinessWebsiteDesign['fontStyle']) {
  switch (fontStyle) {
    case 'editorial-serif':
      return 'font-serif';
    case 'swiss-mono':
      return 'font-mono';
    case 'athletic-condensed':
      return 'font-sans tracking-tight';
    default:
      return 'font-sans';
  }
}

export function SafeImg({
  src,
  alt,
  accent,
  brandName,
  className = '',
}: {
  src?: string;
  alt: string;
  accent: string;
  brandName: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-5 text-center select-none ${className}`}
        style={{
          background: `radial-gradient(circle at 30% 25%, ${accent}45, transparent 60%), linear-gradient(135deg, #111318 0%, #1d222c 100%)`,
        }}
      >
        <span className="text-[10px] uppercase tracking-[0.22em] text-white/60 font-mono">
          {brandName}
        </span>
        <span className="mt-1 text-[13px] font-medium text-white/90 max-w-[20ch] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/**
 * Distinct gallery thumbnail visually faithful to each showcase style in the reference gallery
 */
export function GalleryCardThumbnail({ site }: { site: BusinessWebsiteDesign }) {
  const fontCls = getFontCls(site.fontStyle);

  // 1. Smoothie Slider (Lavender/Green Blendy aesthetic with floating fruit & big word)
  if (site.engine === 'smoothie-slider') {
    return (
      <div
        className={`relative w-full aspect-[16/10] overflow-hidden p-3.5 flex flex-col justify-between select-none ${fontCls}`}
        style={{
          background: 'linear-gradient(145deg, #DED3F7 0%, #C7B8EE 100%)',
          color: '#1E1436',
        }}
      >
        <div className="flex items-center justify-between text-[8.5px] font-semibold opacity-80 z-10">
          <span className="font-bold">Blendy</span>
          <div className="flex gap-2 opacity-75">
            <span>Berry</span>
            <span>Kiwi</span>
            <span>Mango</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#1E1436] text-white text-[7.5px]">SHOP</span>
        </div>

        <div className="relative flex-1 flex items-center justify-center">
          <span className="text-[62px] sm:text-[68px] font-black tracking-tighter leading-none text-white/95 select-none">
            Berry
          </span>
          {/* Floating berry orbs */}
          <span className="absolute left-6 top-4 w-6 h-6 rounded-full bg-[#BE123C] shadow-md opacity-90" />
          <span className="absolute right-7 top-3 w-5 h-5 rounded-full bg-[#312E81] shadow-md opacity-85" />
          <span className="absolute left-10 bottom-3 w-4 h-4 rounded-full bg-[#4338CA] shadow-md opacity-80" />
          <span className="absolute right-8 bottom-4 w-7 h-7 rounded-full bg-[#E11D48] shadow-md opacity-90" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[74px] h-[108px] rounded-[18px] bg-gradient-to-b from-[#9D4EDD] via-[#7B2CBF] to-[#5A189A] border-2 border-white/80 shadow-2xl flex flex-col items-center justify-between p-2">
              <span className="w-7 h-2 rounded-full bg-white/90" />
              <div className="bg-white/90 rounded-[8px] px-1.5 py-1 text-center w-full">
                <span className="block text-[9px] font-black text-[#1E1436]">Blendy</span>
                <span className="block text-[6.5px] font-bold text-[#7B2CBF]">WILD BERRY</span>
              </div>
              <span className="text-[7px] text-white/90 font-semibold">250ml</span>
            </div>
          </div>
        </div>

        <div className="text-center text-[8px] font-bold tracking-widest uppercase opacity-75 z-10">
          SHOP NOW
        </div>
      </div>
    );
  }

  // 2. Outfit Carousel ("Try the Look." white horizontal model carousel + right sidebar)
  if (site.engine === 'outfit-carousel') {
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-white text-[#111] flex flex-col justify-between p-3 select-none ${fontCls}`}>
        <div className="flex items-center justify-between text-[8px]">
          <span className="font-bold">Try the Look.</span>
          <span className="text-black/45 font-mono">4 SILHOUETTES</span>
        </div>
        <div className="grid grid-cols-12 gap-2 flex-1 py-1.5 min-h-0">
          <div className="col-span-8 grid grid-cols-3 gap-1.5 h-full">
            <div className="rounded-[6px] overflow-hidden bg-slate-100 opacity-60">
              <SafeImg src={site.secondaryImage} alt="Look 1" accent="#111" brandName="TRYLK" className="w-full h-full object-cover" />
            </div>
            <div className="rounded-[6px] overflow-hidden bg-slate-100 ring-1 ring-black/20">
              <SafeImg src={site.heroImage} alt="Look 2" accent="#111" brandName="TRYLK" className="w-full h-full object-cover" />
            </div>
            <div className="rounded-[6px] overflow-hidden bg-slate-100 opacity-75">
              <SafeImg src="/assets/aistudio/images_7ecd594a.jpg" alt="Look 3" accent="#111" brandName="TRYLK" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="col-span-4 rounded-[6px] border border-black/10 bg-[#F8F8FA] p-1.5 flex flex-col justify-between">
            <div className="space-y-1">
              {site.catalogItems.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center justify-between text-[7px] bg-white px-1.5 py-1 rounded border border-black/5">
                  <span className="truncate font-medium max-w-[44px]">{item.title.split(' ')[0]}</span>
                  <span className="font-bold tabular-nums">{item.priceDisplay}</span>
                </div>
              ))}
            </div>
            <span className="w-full py-1 rounded bg-black text-white text-center text-[7px] font-bold">
              SHOP LOOK
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 3. Protein Bars (5 Fanned Pastel Packagings + "BERRY OAT")
  if (site.engine === 'protein-bars') {
    const packs = [
      { bg: '#F472B6', label: 'BERRY', rot: '-8deg' },
      { bg: '#FBBF24', label: 'CHOCO', rot: '-4deg' },
      { bg: '#818CF8', label: 'BERRY OAT', rot: '0deg', focus: true },
      { bg: '#F59E0B', label: 'CARAMEL', rot: '4deg' },
      { bg: '#FB7185', label: 'CRISP', rot: '8deg' },
    ];
    return (
      <div
        className={`relative w-full aspect-[16/10] overflow-hidden p-3.5 flex flex-col justify-between select-none ${fontCls}`}
        style={{ background: 'linear-gradient(160deg, #E2D9F3 0%, #C6B6E8 100%)', color: '#1E1633' }}
      >
        <div className="flex items-center justify-between text-[8px] font-semibold opacity-75">
          <span>STRIDE</span>
          <span>REAL FOOD, FIRST</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 py-1">
          {packs.map((p) => (
            <div
              key={p.label}
              className={`rounded-[7px] border border-white/60 shadow-lg flex flex-col items-center justify-center text-white font-black text-center transition-transform duration-300 group-hover:scale-105 ${
                p.focus ? 'w-[46px] h-[74px] z-10' : 'w-[34px] h-[60px] opacity-85'
              }`}
              style={{ backgroundColor: p.bg, transform: `rotate(${p.rot})` }}
            >
              <span className="text-[7px] leading-tight px-1">{p.label}</span>
              <span className="text-[6px] font-normal opacity-85 mt-1">22G</span>
            </div>
          ))}
        </div>
        <div className="text-center text-[17px] font-black tracking-tight leading-none">
          BERRY OAT
        </div>
      </div>
    );
  }

  // 4. Flower Valley ("Grown, not built." black glowing floral particles)
  if (site.engine === 'flower-valley') {
    return (
      <div
        className={`relative w-full aspect-[16/10] overflow-hidden p-4 flex flex-col justify-between select-none ${fontCls}`}
        style={{
          background:
            'radial-gradient(circle at 65% 58%, rgba(234,179,8,0.45), transparent 40%), radial-gradient(circle at 30% 62%, rgba(34,197,94,0.35), transparent 45%), radial-gradient(circle at 75% 32%, rgba(236,72,153,0.32), transparent 38%), #050705',
          color: '#FFFFFF',
        }}
      >
        <div className="flex items-center justify-between text-[8px] text-white/65">
          <span>Flora 3D</span>
          <span className="px-2 py-0.5 rounded-full border border-white/25 text-[7px]">ENTER</span>
        </div>
        <div className="text-center">
          <p className="text-[22px] sm:text-[24px] font-serif font-semibold tracking-tight drop-shadow">
            Grown, not built.
          </p>
        </div>
        <div className="flex justify-between text-[7.5px] font-mono text-white/55">
          <span>48,000 PARTICLES</span>
          <span>BIOME 01</span>
        </div>
      </div>
    );
  }

  // 5. 3D Portfolio (Numbered 01 / 02 rows + 3 colorful media bento)
  if (site.engine === 'portfolio-3d') {
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-[#09090C] text-white p-3.5 flex flex-col justify-between select-none ${fontCls}`}>
        <div className="grid grid-cols-12 gap-2.5 flex-1 min-h-0">
          <div className="col-span-5 flex flex-col justify-between py-1">
            <div>
              <span className="text-[22px] font-black leading-none block">01</span>
              <span className="text-[7px] uppercase tracking-wider text-white/55 block mt-1">
                CLIENT · Nextlevel Studio
              </span>
              <span className="mt-1.5 inline-block px-1.5 py-0.5 rounded border border-white/20 text-[6.5px]">
                LIVE PROJECT
              </span>
            </div>
            <div className="opacity-45">
              <span className="text-[16px] font-black leading-none block">02</span>
              <span className="text-[7px] uppercase tracking-wider block">PERSONAL</span>
            </div>
          </div>
          <div className="col-span-7 grid grid-cols-2 gap-1.5 h-full">
            <div className="rounded-[7px] overflow-hidden">
              <SafeImg src={site.secondaryImage} alt="Case 1" accent="#C50022" brandName="01" className="w-full h-full object-cover" />
            </div>
            <div className="rounded-[7px] overflow-hidden">
              <SafeImg src={site.heroImage} alt="Case 2" accent="#C50022" brandName="02" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 6. Embers Foundry (Exact Higgsfield gate plate + "Embers" behind dark vignette)
  if (site.engine === 'forge-gate') {
    return (
      <div
        className={`relative w-full aspect-[16/10] overflow-hidden select-none ${fontCls}`}
        style={{ backgroundColor: '#121110', color: '#EDE3DA' }}
      >
        {site.thumbImage && (
          <SafeImg
            src={site.thumbImage}
            alt="Embers Foundry"
            accent="#C5794B"
            brandName="Embers Foundry"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/55" />
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[7.5px] tracking-widest uppercase text-[#EDE3DA]/85">
          <span>EMBERS FOUNDRY</span>
          <span>SECTION 01 · PLAY FILM</span>
        </div>
        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
          <p className="text-[22px] font-black tracking-tight leading-none text-[#EDE3DA]">
            Embers
          </p>
          <span className="text-[8px] font-mono uppercase tracking-widest text-[#C5794B]">
            MP4 SCRUB
          </span>
        </div>
      </div>
    );
  }

  // 7. Cookie Tin (Royal Cobalt Blue + angled white ribbon + crisp 2x2 sprite cookie)
  if (site.engine === 'cookie-tin') {
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-[#1F5FE0] text-white p-3.5 flex flex-col justify-between select-none ${fontCls}`}>
        <div className="-mx-6 -mt-1 bg-white text-[#1F5FE0] py-0.5 px-6 text-[7.5px] font-extrabold tracking-wide rotate-[-2deg] shadow-xs whitespace-nowrap overflow-hidden">
          share anywhere with Butterly — share anywhere with Butterly —
        </div>
        <div className="grid grid-cols-12 gap-2 items-center flex-1 pt-2">
          <div className="col-span-6">
            <p className="text-[13.5px] font-black leading-[1.05]">
              Not just butter cookies.
            </p>
            <span className="mt-2 inline-block px-2 py-0.5 rounded-full bg-[#F8C948] text-[#0F2357] text-[7.5px] font-bold">
              3D Tin
            </span>
          </div>
          <div className="col-span-6 flex items-center justify-center">
            <div className="w-[78px] h-[78px] rounded-full bg-[#133DA0] border-2 border-[#F8C948]/80 shadow-xl overflow-hidden relative flex items-center justify-center">
              {site.thumbImage ? (
                <div
                  className="w-full h-full"
                  style={{
                    backgroundImage: `url("${site.thumbImage}")`,
                    backgroundSize: '200% 200%',
                    backgroundPosition: '0% 0%',
                  }}
                />
              ) : (
                <span className="text-[10px] font-bold text-[#F8C948]">Butterly</span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. Shelf Hero (9 Book Spines standing on gallery stone wall with expanded cover center)
  if (site.engine === 'shelf-hero') {
    const spines = ['#1E293B', '#334155', '#0F172A', '#3B4252', '#1F2937', '#292524', '#3F3F46'];
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-[#E6E4DF] text-[#141413] p-3 flex flex-col justify-between select-none ${fontCls}`}>
        <div className="text-center text-[7.5px] font-serif uppercase tracking-widest opacity-70">
          The Observer Press
        </div>
        <div className="flex-1 flex items-end justify-center gap-1 pt-2 pb-1">
          {spines.slice(0, 3).map((c, idx) => (
            <div
              key={c + idx}
              className="w-4 h-[78%] rounded-t-[2px] flex items-center justify-center text-white/80 text-[5.5px] font-mono"
              style={{ backgroundColor: c, writingMode: 'vertical-rl' }}
            >
              VOL 0{idx + 1}
            </div>
          ))}
          <div className="w-[56px] h-[88%] rounded-[3px] overflow-hidden shadow-lg border border-black/20 mx-0.5 bg-white">
            <SafeImg src={site.heroImage} alt="The Observer" accent="#141413" brandName="OBSERVER" className="w-full h-full object-cover" />
          </div>
          {spines.slice(3).map((c, idx) => (
            <div
              key={c + idx}
              className="w-4 h-[78%] rounded-t-[2px] flex items-center justify-center text-white/80 text-[5.5px] font-mono"
              style={{ backgroundColor: c, writingMode: 'vertical-rl' }}
            >
              VOL 0{idx + 5}
            </div>
          ))}
        </div>
        <div className="h-1 bg-black/15 rounded-full mx-3" />
      </div>
    );
  }

  // 9. Print Gallery ("CITRUS SEASON" receding white gallery corridor wall)
  if (site.engine === 'print-gallery') {
    const colors = ['#F59E0B', '#EA580C', '#16A34A', '#2563EB', '#EAB308'];
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-[#F7F5F0] text-[#18181B] p-3.5 flex flex-col justify-between select-none ${fontCls}`}>
        <div className="flex items-center justify-between text-[8px] font-mono opacity-60">
          <span>CITRUS GALLERY</span>
          <span>ARCHIVAL OAK</span>
        </div>
        <div className="flex-1 flex items-center justify-center gap-2 px-2">
          {colors.map((c, i) => (
            <div
              key={c}
              className="rounded-[3px] bg-white border-2 border-amber-700/40 shadow-md p-1 flex items-center justify-center"
              style={{
                width: `${40 - i * 4}px`,
                height: `${58 - i * 6}px`,
                transform: 'perspective(220px) rotateY(-12deg)',
              }}
            >
              <div className="w-full h-full rounded-[1px]" style={{ backgroundColor: `${c}CC` }} />
            </div>
          ))}
        </div>
        <p className="text-[16px] font-black tracking-tight leading-none">
          CITRUS SEASON
        </p>
      </div>
    );
  }

  // 10. Boba Pour (Dark Espresso Brown + huge PEARL / TEA + centered boba cup)
  if (site.engine === 'boba-pour') {
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-[#160B06] text-[#E8B87D] p-3.5 flex items-center justify-between select-none ${fontCls}`}>
        <span className="text-[18px] font-black tracking-widest leading-none opacity-85" style={{ writingMode: 'vertical-rl' }}>
          PEARL
        </span>
        <div className="flex flex-col items-center justify-center gap-1">
          <span className="text-[7px] px-1.5 py-0.5 rounded-full border border-[#E8B87D]/50 text-[#FDF5E6] font-mono">
            100% CHEWY
          </span>
          <div className="w-[54px] h-[70px] rounded-b-[14px] rounded-t-[4px] bg-gradient-to-b from-[#F5E6D3] via-[#D9A773] to-[#4A2511] border-2 border-[#E8B87D] relative flex flex-col justify-end p-1.5">
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-1.5 h-5 bg-[#E8B87D] rotate-12" />
            <div className="flex justify-center gap-1">
              <span className="w-2 h-2 rounded-full bg-black/85" />
              <span className="w-2 h-2 rounded-full bg-black/85" />
              <span className="w-2 h-2 rounded-full bg-black/85" />
            </div>
          </div>
          <span className="text-[7px] text-[#FDF5E6]/70 font-mono">SLURP RESPONSIBLY</span>
        </div>
        <span className="text-[18px] font-black tracking-widest leading-none opacity-85" style={{ writingMode: 'vertical-rl' }}>
          TEA
        </span>
      </div>
    );
  }

  // 11. Moss Island (Light cloudy scientific canvas + mossy terrain island)
  if (site.engine === 'moss-island') {
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-[#E8ECEF] text-[#111814] p-3.5 flex flex-col justify-between select-none ${fontCls}`}>
        <div className="flex items-center justify-between text-[7.5px] opacity-65">
          <span>Veridian Earth</span>
          <span className="font-mono">ISO 14064</span>
        </div>
        <div className="text-center max-w-[24ch] mx-auto">
          <p className="text-[13px] font-semibold tracking-tight leading-tight">
            Measure the Living Planet
          </p>
        </div>
        <div className="mx-auto w-[78%] h-[54px] rounded-t-[40px] bg-gradient-to-t from-[#365314] via-[#4D7C0F] to-[#84CC16] shadow-lg relative flex items-center justify-center">
          <span className="px-2 py-0.5 rounded bg-white/90 text-[#111814] text-[7.5px] font-mono font-bold shadow">
            4,280 LIVE FIELD SENSORS
          </span>
        </div>
      </div>
    );
  }

  // 12. Style Studio (VELL Penthouse Wardrobe Studio UI)
  if (site.engine === 'style-studio') {
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-[#DDE3EC] text-[#111827] p-2.5 flex items-stretch gap-2 select-none ${fontCls}`}>
        <div className="w-1/4 rounded-[8px] bg-white/85 backdrop-blur-xs p-1.5 flex flex-col justify-between text-[7px]">
          <span className="font-black text-[9px]">VELL</span>
          <div className="space-y-1 opacity-70">
            <div className="px-1.5 py-0.5 rounded bg-black text-white">Jacket</div>
            <div className="px-1.5 py-0.5 rounded bg-black/5">Denim</div>
            <div className="px-1.5 py-0.5 rounded bg-black/5">Bag</div>
          </div>
          <span className="font-mono opacity-60">9 PCS</span>
        </div>
        <div className="flex-1 rounded-[8px] overflow-hidden relative shadow">
          <SafeImg src={site.heroImage} alt="VELL Studio" accent="#111827" brandName="VELL" className="w-full h-full object-cover" />
        </div>
        <div className="w-[30%] rounded-[8px] bg-white/90 p-1.5 grid grid-cols-2 gap-1">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="rounded bg-slate-200/80 flex items-center justify-center text-[7px] font-mono text-slate-600">
              0{n}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 13. Tides in Motion (White centered headline + fanned pastel cards at bottom)
  if (site.engine === 'tides-motion') {
    const cards = ['#FDE68A', '#FBCFE8', '#BFDBFE', '#A7F3D0'];
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden bg-white text-[#0F1115] p-3.5 flex flex-col justify-between select-none ${fontCls}`}>
        <div className="flex items-center justify-between text-[8px]">
          <span className="font-bold">Tidewell</span>
          <span className="px-2 py-0.5 rounded bg-black text-white text-[7px]">Book Sprint</span>
        </div>
        <div className="text-center my-auto">
          <p className="text-[17px] font-bold tracking-tight">Tides in Motion</p>
        </div>
        <div className="flex items-end justify-center gap-1.5 -mb-2">
          {cards.map((bg, i) => (
            <div
              key={bg}
              className="w-[38px] h-[44px] rounded-t-[8px] shadow-md border border-black/10"
              style={{
                backgroundColor: bg,
                transform: `rotate(${(i - 1.5) * 6}deg)`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // 14. Real Estate Infinity Zoom / Savanna Lodge / Naughtee Bistro (Full-Bleed Atmospheric)
  if (
    site.engine === 'real-estate-zoom' ||
    site.engine === 'savanna-lodge' ||
    site.engine === 'food-menu-order'
  ) {
    return (
      <div className={`relative w-full aspect-[16/10] overflow-hidden select-none ${fontCls}`} style={{ backgroundColor: '#0A0A0C' }}>
        <SafeImg src={site.heroImage} alt={site.brandName} accent={site.palette.accent} brandName={site.brandName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-black/40" />
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[8px] text-white/85">
          <span className="font-bold tracking-widest uppercase">{site.brandName}</span>
          <span className="px-2 py-0.5 rounded font-semibold" style={{ backgroundColor: site.palette.accent, color: site.palette.accentText }}>
            {site.navLinks[3]}
          </span>
        </div>
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
          <p className="text-[15px] sm:text-[17px] font-bold leading-tight tracking-tight line-clamp-2">
            {site.heroHeadline}
          </p>
          <div className="shrink-0 rounded-[6px] bg-white/95 text-[#111] px-2 py-1 text-right shadow">
            <span className="block text-[6.5px] uppercase text-black/55">{site.metrics[0]?.label}</span>
            <span className="text-[10px] font-bold tabular-nums">{site.metrics[0]?.value}</span>
          </div>
        </div>
      </div>
    );
  }

  // 14b. Helio & Co Solar Hot Sauce (Mustard Solar Poster + Label Card)
  if (site.id === 'helio-hot-sauce') {
    return (
      <div
        className={`relative w-full aspect-[16/10] overflow-hidden p-3.5 flex flex-col justify-between select-none ${fontCls}`}
        style={{ backgroundColor: '#E6C254', color: '#14120B' }}
      >
        <div className="flex items-center justify-between text-[8px] font-bold tracking-wider uppercase z-10">
          <span>HELIO&amp;CO</span>
          <span className="px-2 py-0.5 rounded-full bg-[#14120B] text-[#EEEDE8] text-[7px]">
            3D WEBGL
          </span>
        </div>
        <div className="relative flex-1 flex items-center justify-center">
          <span className="text-[46px] font-black tracking-tighter leading-none opacity-95">
            SOLAR
          </span>
          {site.thumbImage && (
            <div className="absolute w-[48px] h-[66px] rounded-[7px] overflow-hidden border-2 border-[#14120B] shadow-xl rotate-[-4deg] bg-[#EEEDE8]">
              <SafeImg
                src={site.thumbImage}
                alt="Helio & Co Bottle"
                accent="#A50F17"
                brandName="HELIO"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
        <div className="flex items-center justify-between text-[7.5px] font-semibold uppercase tracking-widest">
          <span>SLOW BURN</span>
          <span>120K / 500K SHU</span>
        </div>
      </div>
    );
  }

  // 14c. Novu® London High-Fashion 3D Fennec Fox
  if (site.id === 'novu-london') {
    return (
      <div
        className={`relative w-full aspect-[16/10] overflow-hidden select-none ${fontCls}`}
        style={{ backgroundColor: '#E9E6E1', color: '#111111' }}
      >
        {site.thumbImage && (
          <SafeImg
            src={site.thumbImage}
            alt="Novu London"
            accent="#FF5A1F"
            brandName="Novu London"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#E9E6E1]/75 via-transparent to-[#E9E6E1]/80" />
        <div className="absolute top-2.5 left-3 right-3 flex items-baseline justify-between">
          <span className="text-[17px] font-black tracking-tight leading-none">
            Novu<sup className="text-[#FF5A1F]">®</sup>
          </span>
          <span className="text-[17px] font-black tracking-wider leading-none">
            LONDON
          </span>
        </div>
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[7.5px] font-bold uppercase tracking-widest">
          <span className="px-2 py-0.5 rounded-full bg-[#111111] text-[#E9E6E1]">
            241 FRAMES
          </span>
          <span className="text-[#111111]">PRESS NOVUBAR</span>
        </div>
      </div>
    );
  }

  // 15. SaaS / EV / Chronos / Clinic Default Clean Visual Card
  return (
    <div
      className={`relative w-full aspect-[16/10] overflow-hidden p-3.5 flex flex-col justify-between select-none ${fontCls}`}
      style={{ backgroundColor: site.palette.bg, color: site.palette.text }}
    >
      <div className="flex items-center justify-between text-[8px]">
        <span className="font-bold">{site.brandName}</span>
        <span className="font-mono opacity-60">{site.domain}</span>
      </div>
      <div className="grid grid-cols-12 gap-2.5 items-center flex-1 py-1 min-h-0">
        <div className="col-span-7">
          <p className="text-[13px] font-semibold leading-[1.15] line-clamp-2">
            {site.heroHeadline}
          </p>
          <span
            className="mt-2 inline-block px-2 py-0.5 rounded text-[7.5px] font-semibold"
            style={{ backgroundColor: site.palette.accent, color: site.palette.accentText }}
          >
            {site.primaryCta}
          </span>
        </div>
        <div className="col-span-5 h-full rounded-[8px] overflow-hidden border flex items-center justify-center" style={{ borderColor: site.palette.border, backgroundColor: site.palette.surface }}>
          {site.heroImage ? (
            <SafeImg src={site.heroImage} alt={site.brandName} accent={site.palette.accent} brandName={site.brandName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[15px] font-bold tabular-nums" style={{ color: site.palette.accent }}>
              {site.oversizedHeroWord}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between text-[7.5px] opacity-65 tabular-nums">
        <span>{site.metrics[0]?.label}: {site.metrics[0]?.value}</span>
        <span>{site.metrics[1]?.value}</span>
      </div>
    </div>
  );
}

/**
 * Full Interactive Scrollable Multi-Section Business Website Renderer
 */
export function LiveWebsiteRenderer({
  site,
  viewport,
}: {
  site: BusinessWebsiteDesign;
  viewport: ResponsiveDevice;
}) {
  if (site.liveDemoUrl) {
    return (
      <div className="w-full h-full bg-black relative overflow-hidden">
        <iframe
          key={site.id}
          src={site.liveDemoUrl}
          title={`${site.brandName} — ${site.showcaseTitle}`}
          className="w-full h-full border-0 block bg-black"
          allow="autoplay; fullscreen"
        />
      </div>
    );
  }

  return <InlineWebsiteRenderer site={site} viewport={viewport} />;
}

function InlineWebsiteRenderer({
  site,
  viewport,
}: {
  site: BusinessWebsiteDesign;
  viewport: ResponsiveDevice;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [bag, setBag] = useState<{ item: WebsiteCatalogItem; qty: number }[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Domain interactive states
  const [selectedSize, setSelectedSize] = useState('M');
  const [sweetness, setSweetness] = useState('50% Sweet');
  const [iceLevel, setIceLevel] = useState('Regular Ice');
  const [stayNights, setStayNights] = useState(3);
  const [saasSeats, setSaasSeats] = useState(25);
  const [selectedSlot, setSelectedSlot] = useState('11:00 AM');
  const [selectedDay, setSelectedDay] = useState('Tomorrow');
  const [loanYears, setLoanYears] = useState(20);
  const [activeBookIdx, setActiveBookIdx] = useState(3);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadConfirmed, setLeadConfirmed] = useState(false);

  useEffect(() => {
    setActiveVariantIdx(0);
    setBag(site.catalogItems[0] ? [{ item: site.catalogItems[0], qty: 1 }] : []);
    setBagOpen(false);
    setCheckoutDone(false);
    setOpenFaqIdx(0);
    setLeadName('');
    setLeadEmail('');
    setLeadConfirmed(false);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0 });
    }
  }, [site.id, site.catalogItems]);

  const activeVariant = site.variants[activeVariantIdx] ?? site.variants[0];
  const dynamicBg = activeVariant?.bgTint ?? site.palette.bg;
  const dynamicAccent = activeVariant?.accentColor ?? site.palette.accent;
  const dynamicHeroImage = activeVariant?.image ?? site.heroImage;

  const isMobile = viewport === 'mobile';
  const fontCls = getFontCls(site.fontStyle);

  const addToBag = (item: WebsiteCatalogItem) => {
    setCheckoutDone(false);
    setBag((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) => (e.item.id === item.id ? { ...e, qty: e.qty + 1 } : e));
      }
      return [...prev, { item, qty: 1 }];
    });
    setBagOpen(true);
  };

  const updateBagQty = (itemId: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((e) => (e.item.id === itemId ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0)
    );
  };

  const bagCount = useMemo(() => bag.reduce((acc, e) => acc + e.qty, 0), [bag]);
  const bagSubtotal = useMemo(
    () => bag.reduce((acc, e) => acc + e.item.numericPrice * e.qty, 0),
    [bag]
  );

  const scrollToSection = (sectionId: string) => {
    const el = containerRef.current?.querySelector(`#${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isCartType =
    site.engine === 'smoothie-slider' ||
    site.engine === 'outfit-carousel' ||
    site.engine === 'protein-bars' ||
    site.engine === 'cookie-tin' ||
    site.engine === 'print-gallery' ||
    site.engine === 'boba-pour' ||
    site.engine === 'style-studio' ||
    site.engine === 'food-menu-order';

  const shelfSpines = [
    { title: 'The Silent Valley', col: '#1E293B', year: 'Vol. 01' },
    { title: 'The Blue Hour', col: '#334155', year: 'Vol. 02' },
    { title: 'River of Salt', col: '#0F172A', year: 'Vol. 03' },
    { title: 'The Observer', col: '#18181B', year: 'Vol. 05', cover: site.heroImage },
    { title: 'Fallen Birds', col: '#292524', year: 'Vol. 06' },
    { title: 'Quiet War', col: '#3F3F46', year: 'Vol. 07' },
    { title: 'The Red Door', col: '#451A03', year: 'Vol. 08' },
  ];

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-y-auto scroll-smooth transition-colors duration-300 ${fontCls}`}
      style={{
        backgroundColor: dynamicBg,
        color: site.palette.text,
      }}
    >
      {/* 1. Strict 3-Zone Top Bar */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md px-5 sm:px-8 lg:px-12 py-3.5 border-b flex items-center justify-between gap-6 transition-colors duration-300"
        style={{
          backgroundColor: site.isDarkTheme ? `${dynamicBg}E8` : `${dynamicBg}ED`,
          borderColor: site.palette.border,
        }}
      >
        <button
          type="button"
          onClick={() => scrollToSection('site-hero')}
          className="text-[17px] sm:text-[19px] font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
        >
          {site.brandName}
        </button>

        {!isMobile && (
          <nav className="flex items-center gap-6 text-[13.5px] font-medium">
            {site.engine === 'smoothie-slider' ? (
              site.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setActiveVariantIdx(idx)}
                  className={`transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
                    activeVariantIdx === idx ? 'font-bold underline underline-offset-4 opacity-100' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {v.label}
                </button>
              ))
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => scrollToSection('site-interactive')}
                  className="hover:opacity-100 opacity-75 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {site.navLinks[0]}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('site-story')}
                  className="hover:opacity-100 opacity-75 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {site.navLinks[1]}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('site-faq')}
                  className="hover:opacity-100 opacity-75 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {site.navLinks[2]}
                </button>
              </>
            )}
          </nav>
        )}

        <div className="flex items-center gap-3 shrink-0">
          {isCartType ? (
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: dynamicAccent,
                color: site.palette.accentText,
              }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {site.navLinks[3]} ({bagCount})
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => scrollToSection('site-contact')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: dynamicAccent,
                color: site.palette.accentText,
              }}
            >
              {site.navLinks[3]}
            </button>
          )}
        </div>
      </header>

      {/* 2. Bespoke Interactive Hero per Website Design */}
      <section id="site-hero" className="px-5 sm:px-8 lg:px-12 pt-8 pb-10 sm:py-12">
        {/* A. SMOOTHIE SLIDER / PROTEIN BARS */}
        {(site.engine === 'smoothie-slider' || site.engine === 'protein-bars') && (
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-[12px] font-bold uppercase tracking-widest opacity-75">
                {site.heroKicker}
              </p>
            </div>

            <div
              className="relative mt-5 rounded-[24px] border p-6 sm:p-10 overflow-hidden flex flex-col items-center justify-center min-h-[340px]"
              style={{ backgroundColor: 'rgba(255,255,255,0.28)', borderColor: site.palette.border }}
            >
              <span className="text-[72px] sm:text-[148px] font-black tracking-tighter leading-none text-white/95 select-none pointer-events-none text-center">
                {activeVariant.heroStat}
              </span>

              <div className={`relative z-10 -mt-10 sm:-mt-20 grid gap-6 items-center w-full max-w-4xl ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'}`}>
                <div className="md:col-span-5 flex justify-center">
                  {site.engine === 'smoothie-slider' ? (
                    <div className="w-[165px] h-[220px] rounded-[28px] bg-white shadow-2xl border-2 border-black/15 p-5 flex flex-col items-center justify-between">
                      <span className="w-12 h-3 rounded-full bg-black/85" />
                      <div className="text-center">
                        <span className="block text-[21px] font-black text-black">{site.brandName}</span>
                        <span className="block text-[11.5px] font-bold text-black/65 mt-1">{activeVariant.label}</span>
                      </div>
                      <span className="px-3 py-1 rounded-full text-[10.5px] font-bold" style={{ backgroundColor: dynamicBg, color: site.palette.text }}>
                        {activeVariant.sublabel}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 py-2">
                      {site.variants.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setActiveVariantIdx(idx)}
                          className={`rounded-[12px] border-2 border-white/80 shadow-xl text-white font-black flex flex-col items-center justify-center transition-all cursor-pointer ${
                            activeVariantIdx === idx ? 'w-[78px] h-[145px] scale-105 z-10' : 'w-[52px] h-[112px] opacity-80'
                          }`}
                          style={{ backgroundColor: v.accentColor }}
                        >
                          <span className="text-[10px] leading-tight px-1">{v.label}</span>
                          <span className="text-[8.5px] font-normal mt-1 opacity-90">22g</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="md:col-span-7 text-center md:text-left space-y-4">
                  <p className="text-[15.5px] sm:text-[17.5px] leading-[1.55] font-medium">
                    {site.heroSubheadline}
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    {site.variants.map((v, idx) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveVariantIdx(idx)}
                        className={`px-4 py-2 rounded-[9px] text-[12.5px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                          activeVariantIdx === idx ? 'bg-black text-white shadow-md' : 'bg-white/80 text-black hover:bg-white'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* B. SHELF HERO (Interactive Book Spines Expanding Into Cover) */}
        {site.engine === 'shelf-hero' && (
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <p className="text-[12px] font-mono opacity-65">{site.heroKicker}</p>
              <h1 className="mt-2 text-[28px] sm:text-[42px] font-bold tracking-tight leading-[1.08] [text-wrap:balance]">
                {site.heroHeadline}
              </h1>
            </div>

            <div className="rounded-[20px] border p-5 sm:p-8 flex flex-col gap-5" style={{ backgroundColor: site.palette.surface, borderColor: site.palette.border }}>
              <div className="flex items-end justify-center gap-2 overflow-x-auto pb-2 min-h-[240px]">
                {shelfSpines.map((book, idx) => {
                  const isExpanded = activeBookIdx === idx;
                  return (
                    <button
                      key={book.title}
                      type="button"
                      onClick={() => setActiveBookIdx(idx)}
                      className={`shrink-0 rounded-t-[6px] transition-all duration-300 cursor-pointer flex items-center justify-center relative overflow-hidden border border-black/15 ${
                        isExpanded ? 'w-[175px] h-[230px] shadow-2xl' : 'w-[42px] sm:w-[50px] h-[205px] hover:-translate-y-2'
                      }`}
                      style={{ backgroundColor: book.col, color: '#FFFFFF' }}
                    >
                      {isExpanded ? (
                        <div className="w-full h-full flex flex-col justify-between p-4 text-left bg-[#18181B]">
                          <span className="text-[9.5px] font-mono text-white/60">{book.year}</span>
                          {book.cover && (
                            <div className="w-full h-24 rounded overflow-hidden my-1">
                              <SafeImg src={book.cover} alt={book.title} accent="#111" brandName={site.brandName} className="w-full h-full object-cover" />
                            </div>
                          )}
                          <div>
                            <p className="text-[14px] font-bold leading-tight">{book.title}</p>
                            <p className="text-[10px] text-white/65 mt-1">Archival Hardcover</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[10px] font-mono tracking-widest uppercase text-white/85" style={{ writingMode: 'vertical-rl' }}>
                          {book.title}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t text-[13px]" style={{ borderColor: site.palette.border }}>
                <span>
                  Inspecting Volume: <strong>{shelfSpines[activeBookIdx]?.title}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('site-interactive')}
                  className="px-4 py-2 rounded-[8px] text-[12px] font-semibold cursor-pointer"
                  style={{ backgroundColor: dynamicAccent, color: site.palette.accentText }}
                >
                  {site.primaryCta}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* C. BOBA POUR / COOKIE TIN / FORGE GATE / FLOWER VALLEY / TIDES / PRINT GALLERY */}
        {(site.engine === 'boba-pour' ||
          site.engine === 'cookie-tin' ||
          site.engine === 'forge-gate' ||
          site.engine === 'flower-valley' ||
          site.engine === 'print-gallery' ||
          site.engine === 'tides-motion') && (
          <div className="max-w-6xl mx-auto">
            <div
              className="rounded-[22px] border p-6 sm:p-10 grid gap-8 items-center"
              style={{ backgroundColor: site.palette.surface, borderColor: site.palette.border }}
            >
              <div className={`grid gap-8 items-center ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
                <div className="lg:col-span-6 space-y-4">
                  <p className="text-[12px] font-mono opacity-75">{site.heroKicker}</p>
                  <h1 className="text-[32px] sm:text-[48px] font-black tracking-tight leading-[1.04] [text-wrap:balance]" style={{ color: site.engine === 'cookie-tin' ? '#1D4ED8' : site.palette.text }}>
                    {site.heroHeadline}
                  </h1>
                  <p className="text-[15px] leading-[1.6]" style={{ color: site.engine === 'cookie-tin' ? '#334155' : site.palette.muted }}>
                    {site.heroSubheadline}
                  </p>

                  {/* Interactive toggles for Boba / Variants */}
                  {site.engine === 'boba-pour' && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {['0% Sugar', '50% Sweet', '100% Classic'].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSweetness(s)}
                          className="px-3 py-1.5 rounded-[7px] text-[11.5px] font-semibold border cursor-pointer"
                          style={
                            sweetness === s
                              ? { backgroundColor: dynamicAccent, color: site.palette.accentText, borderColor: dynamicAccent }
                              : { borderColor: site.palette.border }
                          }
                        >
                          {s}
                        </button>
                      ))}
                      {['Less Ice', 'Regular Ice'].map((ice) => (
                        <button
                          key={ice}
                          type="button"
                          onClick={() => setIceLevel(ice)}
                          className="px-3 py-1.5 rounded-[7px] text-[11.5px] font-semibold border cursor-pointer"
                          style={
                            iceLevel === ice
                              ? { backgroundColor: '#FDF5E6', color: '#160B06' }
                              : { borderColor: site.palette.border }
                          }
                        >
                          {ice}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    {site.variants.map((v, idx) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveVariantIdx(idx)}
                        className="px-3.5 py-2 rounded-[8px] text-[12px] font-semibold border cursor-pointer"
                        style={
                          activeVariantIdx === idx
                            ? { backgroundColor: dynamicAccent, color: site.palette.accentText, borderColor: dynamicAccent }
                            : { borderColor: site.palette.border, color: site.engine === 'cookie-tin' ? '#1E293B' : site.palette.text }
                        }
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Expressive Stage Preview Right */}
                <div className="lg:col-span-6">
                  <div className="rounded-[16px] overflow-hidden border shadow-xl" style={{ borderColor: site.palette.border }}>
                    <GalleryCardThumbnail site={site} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* D. FULL-BLEED PHOTOGRAPHY HERO (Infinity Zoom, Savanna, Naughtee, Style Studio) */}
        {(site.engine === 'real-estate-zoom' ||
          site.engine === 'savanna-lodge' ||
          site.engine === 'food-menu-order' ||
          site.engine === 'style-studio') && (
          <div className="max-w-6xl mx-auto">
            <div className="relative rounded-[20px] overflow-hidden border min-h-[380px] sm:min-h-[450px] flex flex-col justify-between p-6 sm:p-10" style={{ borderColor: site.palette.border }}>
              <SafeImg
                src={dynamicHeroImage}
                alt={site.brandName}
                accent={dynamicAccent}
                brandName={site.brandName}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/40" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-white/85 text-[12px]">
                <span>{site.heroKicker}</span>
                <div className="flex gap-1.5">
                  {site.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveVariantIdx(idx)}
                      className={`px-3 py-1 rounded-[7px] text-[11.5px] font-semibold cursor-pointer ${
                        activeVariantIdx === idx ? 'bg-white text-black' : 'bg-black/55 text-white/85 hover:bg-black/80'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`relative z-10 grid gap-6 items-end ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
                <div className="lg:col-span-8 text-white">
                  <h1 className="text-[32px] sm:text-[52px] font-bold tracking-tight leading-[1.03] [text-wrap:balance]">
                    {site.heroHeadline}
                  </h1>
                  <p className="mt-3 text-[15px] text-white/85 max-w-xl leading-[1.55]">
                    {site.heroSubheadline}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection('site-interactive')}
                      className="px-5 py-2.5 rounded-[8px] text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: dynamicAccent, color: site.palette.accentText }}
                    >
                      {site.primaryCta}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 rounded-[12px] bg-white/95 text-[#111] p-4 shadow-xl">
                  <p className="text-[11px] uppercase tracking-wider text-black/55 font-mono">
                    {activeVariant.label}
                  </p>
                  <p className="mt-1 text-[22px] font-bold tabular-nums">{activeVariant.heroStat}</p>
                  <p className="text-[12px] text-black/70 mt-0.5">{activeVariant.sublabel}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* E. SPLIT HERO FOR OUTFIT CAROUSEL / 3D PORTFOLIO / MOSS ISLAND / SAAS / CLINIC / EV / CHRONOS */}
        {(site.engine === 'outfit-carousel' ||
          site.engine === 'portfolio-3d' ||
          site.engine === 'moss-island' ||
          site.engine === 'editorial-showcase' ||
          site.engine === 'saas-analytics' ||
          site.engine === 'clinic-appointment' ||
          site.engine === 'ev-configurator') && (
          <div className={`max-w-6xl mx-auto grid gap-8 items-stretch ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[12px] font-medium mb-2.5" style={{ color: site.palette.muted }}>
                {site.heroKicker}
              </p>
              <h1 className="text-[30px] sm:text-[46px] font-bold tracking-[-0.025em] leading-[1.06] [text-wrap:balance]">
                {site.heroHeadline}
              </h1>
              <p className="mt-4 text-[15px] leading-[1.6]" style={{ color: site.palette.muted }}>
                {site.heroSubheadline}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {site.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setActiveVariantIdx(idx)}
                    className="px-3.5 py-2 rounded-[8px] text-[12px] font-semibold border cursor-pointer"
                    style={
                      activeVariantIdx === idx
                        ? { backgroundColor: dynamicAccent, color: site.palette.accentText, borderColor: dynamicAccent }
                        : { backgroundColor: site.palette.surface, color: site.palette.text, borderColor: site.palette.border }
                    }
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('site-interactive')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: dynamicAccent, color: site.palette.accentText }}
                >
                  {site.primaryCta}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              {dynamicHeroImage ? (
                <div className="rounded-[16px] overflow-hidden border h-full min-h-[280px] max-h-[420px] relative" style={{ borderColor: site.palette.border }}>
                  <SafeImg src={dynamicHeroImage} alt={site.brandName} accent={dynamicAccent} brandName={site.brandName} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="rounded-[16px] border p-5 sm:p-6 h-full flex flex-col justify-between gap-4" style={{ backgroundColor: site.palette.surface, borderColor: site.palette.border }}>
                  <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: site.palette.border }}>
                    <span className="text-[13px] font-semibold">{activeVariant.label}</span>
                    <span className="text-[12px] font-bold tabular-nums" style={{ color: dynamicAccent }}>
                      {activeVariant.heroStat}
                    </span>
                  </div>
                  {site.engine === 'saas-analytics' && (
                    <div className="space-y-4">
                      <div className="flex items-end gap-2 h-28 pt-2">
                        {[40, 56, 51, 70, 82, 92, 100].map((h, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                            <div
                              className="w-full rounded-t-[5px] transition-all duration-300"
                              style={{
                                height: `${activeVariantIdx === 0 ? h : Math.max(30, h - 10)}%`,
                                backgroundColor: i >= 5 ? dynamicAccent : `${dynamicAccent}55`,
                              }}
                            />
                            <span className="text-[9px] font-mono opacity-55">Q{i + 1}</span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <div className="flex justify-between text-[12px] mb-1">
                          <span style={{ color: site.palette.muted }}>Team Seats</span>
                          <strong className="tabular-nums">{saasSeats} Seats</strong>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={100}
                          step={5}
                          value={saasSeats}
                          onChange={(e) => setSaasSeats(Number(e.target.value))}
                          className="w-full cursor-pointer"
                          style={{ accentColor: dynamicAccent }}
                        />
                      </div>
                    </div>
                  )}
                  {site.engine !== 'saas-analytics' && (
                    <div className="space-y-3">
                      {site.catalogItems.slice(0, 2).map((item) => (
                        <div key={item.id} className="p-3.5 rounded-[10px] border flex items-center justify-between gap-3" style={{ backgroundColor: site.palette.bg, borderColor: site.palette.border }}>
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold truncate">{item.title}</p>
                            <p className="text-[11.5px] truncate" style={{ color: site.palette.muted }}>{item.meta}</p>
                          </div>
                          <span className="text-[13px] font-bold tabular-nums shrink-0" style={{ color: dynamicAccent }}>{item.priceDisplay}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-[11.5px]" style={{ color: site.palette.muted }}>{activeVariant.sublabel}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Full-Width 4-Column Tabular KPI Strip */}
        <div
          className={`max-w-6xl mx-auto mt-10 pt-6 border-t grid gap-4 ${isMobile ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}
          style={{ borderColor: site.palette.border }}
        >
          {site.metrics.map((m) => (
            <div key={m.label}>
              <p className="text-[22px] sm:text-[26px] font-bold tracking-tight tabular-nums">{m.value}</p>
              <p className="text-[12px]" style={{ color: site.palette.muted }}>{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Interactive Catalog / Booking / Calculator Section */}
      <section
        id="site-interactive"
        className="px-5 sm:px-8 lg:px-12 py-10 border-t"
        style={{
          backgroundColor: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.surface,
          color: site.engine === 'cookie-tin' ? '#1E293B' : site.palette.text,
          borderColor: site.palette.border,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[12px] font-medium opacity-70">{site.businessType}</p>
              <h2 className="text-[24px] sm:text-[32px] font-bold tracking-tight mt-1">
                {site.interactiveSectionTitle}
              </h2>
            </div>

            {(site.engine === 'outfit-carousel' || site.engine === 'style-studio') && (
              <div className="flex items-center gap-1.5">
                {['XS', 'S', 'M', 'L', 'XL'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className="w-8 h-8 rounded-[6px] text-[11.5px] font-semibold border cursor-pointer"
                    style={
                      selectedSize === sz
                        ? { backgroundColor: dynamicAccent, color: site.palette.accentText, borderColor: dynamicAccent }
                        : { borderColor: site.palette.border }
                    }
                  >
                    {sz}
                  </button>
                ))}
              </div>
            )}

            {site.engine === 'savanna-lodge' && (
              <div className="flex items-center gap-3 text-[12.5px] p-2 rounded-[8px] border" style={{ backgroundColor: site.palette.bg, borderColor: site.palette.border }}>
                <span>Stay Length:</span>
                <button type="button" onClick={() => setStayNights((n) => Math.max(1, n - 1))} className="p-1 cursor-pointer">
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <strong className="tabular-nums">{stayNights} Nights</strong>
                <button type="button" onClick={() => setStayNights((n) => Math.min(14, n + 1))} className="p-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {site.engine === 'clinic-appointment' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {['Tomorrow', 'Thu', 'Fri'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDay(d)}
                    className="px-3 py-1.5 rounded-[7px] text-[11.5px] font-semibold border cursor-pointer"
                    style={
                      selectedDay === d
                        ? { backgroundColor: dynamicAccent, color: site.palette.accentText, borderColor: dynamicAccent }
                        : { borderColor: site.palette.border }
                    }
                  >
                    {d}
                  </button>
                ))}
                {['09:30 AM', '11:00 AM', '05:30 PM'].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className="px-3 py-1.5 rounded-[7px] text-[11.5px] font-medium border cursor-pointer tabular-nums"
                    style={
                      selectedSlot === slot
                        ? { backgroundColor: dynamicAccent, color: site.palette.accentText, borderColor: dynamicAccent }
                        : { borderColor: site.palette.border }
                    }
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}

            {site.engine === 'real-estate-zoom' && (
              <div className="flex items-center gap-2 text-[12px] p-2 rounded-[8px] border" style={{ backgroundColor: site.palette.bg, borderColor: site.palette.border }}>
                <span>Tenure:</span>
                {[10, 15, 20].map((yrs) => (
                  <button
                    key={yrs}
                    type="button"
                    onClick={() => setLoanYears(yrs)}
                    className="px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer"
                    style={loanYears === yrs ? { backgroundColor: dynamicAccent, color: site.palette.accentText } : {}}
                  >
                    {yrs} Yrs
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
            {site.catalogItems.map((item) => {
              const inBag = bag.find((b) => b.item.id === item.id);
              const computedPrice =
                site.engine === 'savanna-lodge'
                  ? `₹${(item.numericPrice * stayNights).toLocaleString()} (${stayNights}n)`
                  : site.engine === 'real-estate-zoom'
                  ? `${item.priceDisplay} (~₹${Math.round((item.numericPrice * 0.8) / (loanYears * 12) / 100000)}L/mo)`
                  : item.priceDisplay;

              return (
                <div
                  key={item.id}
                  className="rounded-[14px] border p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: site.engine === 'cookie-tin' ? '#F8FAFC' : site.palette.bg,
                    borderColor: site.engine === 'cookie-tin' ? 'rgba(30,58,138,0.12)' : site.palette.border,
                  }}
                >
                  <div>
                    {item.image && (
                      <div className="mb-4 rounded-[10px] overflow-hidden aspect-[4/3] border" style={{ borderColor: site.palette.border }}>
                        <SafeImg src={item.image} alt={item.title} accent={dynamicAccent} brandName={site.brandName} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <h3 className="text-[16px] font-bold leading-snug">{item.title}</h3>
                    <p className="mt-1.5 text-[13px] opacity-75 leading-relaxed">{item.subtitle}</p>
                    <p className="mt-2.5 text-[11.5px] font-medium opacity-60">
                      {item.meta}
                      {site.engine === 'boba-pour' ? ` · ${sweetness} · ${iceLevel}` : ''}
                    </p>
                  </div>

                  <div className="pt-4 border-t flex items-center justify-between gap-2" style={{ borderColor: site.engine === 'cookie-tin' ? 'rgba(30,58,138,0.1)' : site.palette.border }}>
                    <span className="text-[14px] font-bold tabular-nums">{computedPrice}</span>
                    {isCartType ? (
                      <button
                        type="button"
                        onClick={() => addToBag(item)}
                        className="px-3.5 py-2 rounded-[8px] text-[12px] font-semibold cursor-pointer whitespace-nowrap transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: site.engine === 'cookie-tin' ? '#1D4ED8' : dynamicAccent,
                          color: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.accentText,
                        }}
                      >
                        {inBag ? `+ Add (${inBag.qty})` : 'Add to Bag'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => scrollToSection('site-contact')}
                        className="px-3.5 py-2 rounded-[8px] text-[12px] font-semibold cursor-pointer whitespace-nowrap transition-opacity hover:opacity-90"
                        style={{ backgroundColor: dynamicAccent, color: site.palette.accentText }}
                      >
                        {site.engine === 'clinic-appointment' ? `Book ${selectedSlot}` : 'Select & Inquire'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Story / Proof & FAQ */}
      <section id="site-story" className="px-5 sm:px-8 lg:px-12 py-10 border-t" style={{ borderColor: site.palette.border }}>
        <div className={`max-w-6xl mx-auto grid gap-8 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'}`}>
          <div className="md:col-span-6 space-y-4">
            <h3 className="text-[22px] sm:text-[28px] font-bold tracking-tight leading-[1.15]">
              {site.storyHeading}
            </h3>
            <p className="text-[14.5px] leading-[1.65]" style={{ color: site.palette.muted }}>
              {site.storyBody}
            </p>
            <div className="pt-4 border-t" style={{ borderColor: site.palette.border }}>
              <blockquote className="text-[15.5px] font-medium leading-[1.5]">
                &ldquo;{site.proofQuote.quote}&rdquo;
              </blockquote>
              <p className="mt-2 text-[12.5px] font-semibold">
                {site.proofQuote.author}{' '}
                <span className="font-normal" style={{ color: site.palette.muted }}>
                  · {site.proofQuote.role}
                </span>
              </p>
            </div>
          </div>

          <div id="site-faq" className="md:col-span-6 space-y-2.5">
            <p className="text-[12px] font-semibold uppercase tracking-wider mb-3" style={{ color: site.palette.muted }}>
              Common Questions
            </p>
            {site.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-[10px] border overflow-hidden"
                  style={{
                    backgroundColor: site.engine === 'cookie-tin' ? 'rgba(255,255,255,0.12)' : site.palette.surface,
                    borderColor: site.palette.border,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-[13.5px] font-semibold cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-3.5 text-[13px] opacity-80 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Working Lead / Booking Section */}
      <section
        id="site-contact"
        className="px-5 sm:px-8 lg:px-12 py-10 border-t"
        style={{
          backgroundColor: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.surface,
          color: site.engine === 'cookie-tin' ? '#1E293B' : site.palette.text,
          borderColor: site.palette.border,
        }}
      >
        <div
          className="max-w-3xl mx-auto rounded-[16px] border p-6 sm:p-8"
          style={{
            backgroundColor: site.engine === 'cookie-tin' ? '#F8FAFC' : site.palette.bg,
            borderColor: site.engine === 'cookie-tin' ? 'rgba(30,58,138,0.15)' : site.palette.border,
          }}
        >
          {leadConfirmed ? (
            <div className="py-6 text-center space-y-2">
              <div className="w-10 h-10 rounded-full mx-auto flex items-center justify-center bg-emerald-500 text-white">
                <Check className="w-5 h-5" />
              </div>
              <h4 className="text-[18px] font-bold">Confirmed for {leadName}</h4>
              <p className="text-[13.5px] opacity-75">
                Sent details for {site.brandName} ({activeVariant.label}) to {leadEmail}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLeadConfirmed(false);
                  setLeadName('');
                  setLeadEmail('');
                }}
                className="mt-2 text-[12.5px] underline cursor-pointer"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!leadName.trim() || !leadEmail.trim()) return;
                setLeadConfirmed(true);
              }}
              className="space-y-4"
            >
              <div>
                <h4 className="text-[20px] font-bold">{site.primaryCta}</h4>
                <p className="text-[12.5px] opacity-75">
                  Selection: {activeVariant.label}
                  {site.engine === 'clinic-appointment' ? ` · ${selectedDay} at ${selectedSlot}` : ''}
                  {site.engine === 'savanna-lodge' ? ` · ${stayNights} Nights` : ''}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your Full Name"
                  className="px-3.5 py-2.5 rounded-[8px] border text-[13px] focus:outline-none"
                  style={{
                    backgroundColor: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.surface,
                    borderColor: site.engine === 'cookie-tin' ? 'rgba(0,0,0,0.15)' : site.palette.border,
                    color: site.engine === 'cookie-tin' ? '#1E293B' : site.palette.text,
                  }}
                />
                <input
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="Work Email Address"
                  className="px-3.5 py-2.5 rounded-[8px] border text-[13px] focus:outline-none"
                  style={{
                    backgroundColor: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.surface,
                    borderColor: site.engine === 'cookie-tin' ? 'rgba(0,0,0,0.15)' : site.palette.border,
                    color: site.engine === 'cookie-tin' ? '#1E293B' : site.palette.text,
                  }}
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-[8px] text-[13.5px] font-semibold cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: site.engine === 'cookie-tin' ? '#1D4ED8' : dynamicAccent,
                  color: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.accentText,
                }}
              >
                {site.primaryCta}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 6. Footer */}
      <footer
        className="px-5 sm:px-8 lg:px-12 py-6 border-t flex flex-wrap items-center justify-between gap-3 text-[12px]"
        style={{ borderColor: site.palette.border, color: site.palette.muted }}
      >
        <span>© 2026 {site.brandName}. {site.businessType}.</span>
        <span>{site.domain} · Privacy · Terms</span>
      </footer>

      {/* 7. Slide-Up Interactive Bag Drawer */}
      {bagOpen && isCartType && (
        <div
          className="sticky bottom-0 z-40 border-t shadow-2xl p-4 sm:p-5"
          style={{
            backgroundColor: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.bg,
            color: site.engine === 'cookie-tin' ? '#1E293B' : site.palette.text,
            borderColor: site.palette.border,
          }}
        >
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: site.palette.border }}>
              <div className="flex items-center gap-2 font-bold text-[14px]">
                <ShoppingBag className="w-4 h-4" />
                <span>Your {site.brandName} Bag ({bagCount} items)</span>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="p-1 rounded hover:opacity-70 cursor-pointer"
                aria-label="Close shopping bag"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {checkoutDone ? (
              <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-[13.5px] font-semibold">
                  <Check className="w-4 h-4 text-emerald-500" />
                  Order #XM-{site.indexNumber}42 Confirmed · Total ₹{bagSubtotal.toLocaleString()}
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutDone(false)}
                  className="text-[12px] underline cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            ) : bag.length === 0 ? (
              <p className="py-3 text-[13px] opacity-75">
                Your bag is empty. Add an item above to test cart totals.
              </p>
            ) : (
              <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 space-y-2 max-h-36 overflow-y-auto pr-1">
                  {bag.map(({ item, qty }) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 text-[12.5px]">
                      <span className="font-medium truncate">
                        {item.title}
                        {(site.engine === 'outfit-carousel' || site.engine === 'style-studio') ? ` (${selectedSize})` : ''}
                      </span>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.id, -1)}
                          className="p-1 rounded border cursor-pointer"
                          style={{ borderColor: site.palette.border }}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-4 text-center font-semibold">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.id, 1)}
                          className="p-1 rounded border cursor-pointer"
                          style={{ borderColor: site.palette.border }}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <span className="w-16 text-right font-bold">
                          ₹{(item.numericPrice * qty).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.id, -qty)}
                          className="opacity-50 hover:opacity-100 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <span className="block text-[11px] opacity-70">Subtotal</span>
                    <strong className="text-[16px] tabular-nums">₹{bagSubtotal.toLocaleString()}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutDone(true)}
                    className="px-4 py-2.5 rounded-[8px] text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: site.engine === 'cookie-tin' ? '#1D4ED8' : dynamicAccent,
                      color: site.engine === 'cookie-tin' ? '#FFFFFF' : site.palette.accentText,
                    }}
                  >
                    Place Demo Order
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
