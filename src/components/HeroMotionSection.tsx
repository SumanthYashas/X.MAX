'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

import sneakerAdImg from '../assets/images/campaign_sneaker_ad_1794926293703.jpg';
import skincareAdImg from '../assets/images/layout_editorial_skincare_1794926294213.jpg';

const STICKER_SHEET_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_061547_979f8673-f904-4102-90a0-6458bce33bc8.png&w=1200&q=85';

interface HeroMotionSectionProps {
  entranceStarted: boolean;
  onReady3D: () => void;
  onExploreClick: () => void;
  onTestToolsClick?: () => void;
}

interface HeroCardAsset {
  id: number;
  src: string;
  title: string;
  tag: string;
}

const resolveImgSrc = (asset: string | { src: string }): string =>
  typeof asset === 'string' ? asset : asset.src;

const HERO_CARDS: HeroCardAsset[] = [
  {
    id: 0,
    src: '/assets/aistudio/images_7ecd594a.jpg',
    title: 'Fashion 2026 Drop',
    tag: 'Meta 4:5 Ad',
  },
  {
    id: 1,
    src: '/assets/aistudio/Naughtee_Cafe__Brighter_Nights_79b3bddb.png',
    title: 'Naughtee Cafe Nights',
    tag: 'Brand Campaign',
  },
  {
    id: 2,
    src: '/assets/aistudio/ASTRO_X_04eaf7ef.png',
    title: 'Agency Design Post',
    tag: 'Social Identity',
  },
  {
    id: 3,
    src: '/assets/aistudio/post_1_74c44a0b.png',
    title: 'F&B Viral Creative',
    tag: 'High-CTR Meme',
  },
  {
    id: 4,
    src: resolveImgSrc(sneakerAdImg),
    title: 'Velocity Apex Run',
    tag: 'Paid Acquisition',
  },
  {
    id: 5,
    src: resolveImgSrc(skincareAdImg),
    title: 'Botanical Skincare',
    tag: 'D2C Funnel Ad',
  },
];

// Card rise timings & order matching the coastal fan stagger (cards 5, 2, 0, 1, 3, 4)
const CARD_RISE_DELAYS: Record<number, number> = {
  5: 0.28,
  2: 0.35,
  0: 0.38,
  1: 0.45,
  3: 0.55,
  4: 0.61,
};

// Scatter target poses [xFrac, yFrac, rotDeg]
const DESKTOP_SCATTER: Array<[number, number, number]> = [
  [0.08, 0.48, -20],
  [0.2, 0.86, -12],
  [0.8, 0.84, 14],
  [0.38, 1.02, -8],
  [0.92, 0.44, 16],
  [0.62, 1.02, 9],
];

const MOBILE_SCATTER: Array<[number, number, number]> = [
  [0.06, 0.64, -20],
  [0.45, 0.7, 12],
  [0.94, 0.64, 16],
  [0.22, 0.94, -14],
  [0.72, 0.96, 9],
  [0.5, 1.18, 0],
];

// 7 Digital Marketing 9x9 crisp pixel-art icons
// Brand Palette: k = #000000 (black), b = #C50022 (brand red), w = #FFFFFF (white), p = #C50022 (brand red), o = #E31837 (bright red)
const PIXEL_PALETTE: Record<string, string> = {
  k: '#000000',
  b: '#C50022',
  w: '#FFFFFF',
  p: '#C50022',
  o: '#E31837',
};

const PIXEL_ICONS: Array<{ name: string; grid: string[] }> = [
  {
    name: 'Launch Plane',
    grid: [
      '........k',
      '......kkb',
      '....kkwkb',
      '..kkwwkb.',
      'kkwwwkbb.',
      '..kkkbb..',
      '....kb...',
      '....k....',
      '.........',
    ],
  },
  {
    name: 'Paid Reach',
    grid: [
      '......kk.',
      '....kkbwk',
      '..kkbwbwk',
      'kkbbwbwbk',
      'kkbbwbwbk',
      '..kkbwbwk',
      '...kkkbwk',
      '...k.kkk.',
      '...k.....',
    ],
  },
  {
    name: 'Reels Video',
    grid: [
      '.kkkkkkk.',
      'kbbbbbbbk',
      'kbkwwwkbk',
      'kbkwwkkbk',
      'kbkwkkkbk',
      'kbkwwkkbk',
      'kbkwwwkbk',
      'kbbbbbbbk',
      '.kkkkkkk.',
    ],
  },
  {
    name: 'ROAS Growth',
    grid: [
      '.......kk',
      '......kkk',
      '.....kpok',
      '....kppk.',
      '..kkppk..',
      'kbbbpk.kk',
      'kbwbk.kpk',
      'kbwbkkpbk',
      'kkkkkkkkk',
    ],
  },
  {
    name: 'SEO Intent',
    grid: [
      '..kkkk...',
      '.kwwwwk..',
      'kwwbbwwk.',
      'kwwbbwwk.',
      '.kwwwwk..',
      '..kkkkk..',
      '.....kkb.',
      '......kkb',
      '.......k.',
    ],
  },
  {
    name: 'Precision Target',
    grid: [
      '..kkkkk..',
      '.kwwwwwk.',
      'kwkkkkkwk',
      'kwkpppkbk',
      'kwkpookbk',
      'kwkpppkbk',
      'kwkkkkkwk',
      '.kbbbbbk.',
      '..kkkkk..',
    ],
  },
  {
    name: 'Conversion Spark',
    grid: [
      '....kkk..',
      '...kppk..',
      '..kppk...',
      '.kpppokk.',
      'kppppppk.',
      '..kkkppk.',
      '...kppk..',
      '..kppk...',
      '..kkk....',
    ],
  },
];

const HEADLINE_TEXT = 'Ideas into Impact';
const HEADLINE_CHARS = Array.from(HEADLINE_TEXT);

const PLANE_WAYPOINTS: Array<[number, number, number]> = [
  [0.0, -3, 73],
  [0.12, 4, 71],
  [0.27, 13, 65],
  [0.37, 22, 55],
  [0.47, 31, 44],
  [0.54, 32.5, 47.5],
  [0.6, 26, 48],
  [0.67, 21.5, 45],
  [0.74, 22.5, 51.5],
  [0.82, 27, 52],
];

const PLANE_START_DELAY = 0.14;
const PLANE_END_TIME = 1.08; // duration 0.94s
const ICONS_REVEAL_TIME = 1.08;
const MORPH_START_TIME = 1.65;
const MORPH_STEP_DUR = 0.19;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t: number, overshoot = 1.15): number {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158 * overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, u: number): number {
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * u +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * u3)
  );
}

function computeFanPose(
  i: number,
  W: number,
  H: number,
  cw: number,
  isMobile: boolean
): [number, number, number, number, number] {
  const R = isMobile ? W * 1.35 : (1250 * W) / 1440;
  const chordRatio = clamp((1.05 * cw) / (2 * R), -0.99, 0.99);
  const stepRad = 2 * Math.asin(chordRatio);
  const thetaRad = (i - 2.5) * stepRad;
  const thetaDeg = (thetaRad * 180) / Math.PI;
  const cx = isMobile ? W * 0.5 : W * 0.55;
  const cy = H * 0.89 + R;
  const x = cx + R * Math.sin(thetaRad) - (isMobile ? 0 : W * 0.02);
  const y = cy - R * Math.cos(thetaRad) + (isMobile ? cw * 0.2 : 0);
  return [x, y, thetaDeg, 1, 1];
}

function computeScatterPose(
  i: number,
  W: number,
  H: number,
  isMobile: boolean
): [number, number, number, number, number] {
  const raw = isMobile ? MOBILE_SCATTER[i] : DESKTOP_SCATTER[i];
  let yFrac = raw[1];
  if (H < 500 && yFrac < 0.1) yFrac += 0.08;
  return [raw[0] * W, yFrac * H, raw[2], 1, 0.96];
}

function computeScaleVars(W: number, H: number) {
  const isMobile = W < 820 && W < H * 1.1;
  const u = Math.min(W / 1440, H / 800);
  const n = isMobile ? Math.min(1, W / 560) : clamp(W / 1440, 0.62, 1.25);
  const hfs = isMobile ? Math.min(W * 0.104, H * 0.078) : Math.min(W * 0.071, H * 0.125);
  const ic = hfs * 0.62;
  const cw = isMobile ? Math.min(W * 0.3, H * 0.19) : Math.min(W / 1440, H / 780) * 214;
  return { isMobile, u, n, hfs, ic, cw };
}

export function HeroMotionSection({
  entranceStarted,
  onReady3D,
  onExploreClick,
  onTestToolsClick,
}: HeroMotionSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headlineRowRef = useRef<HTMLDivElement | null>(null);
  const firstIconRef = useRef<HTMLSpanElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [planeSpriteReady, setPlaneSpriteReady] = useState(false);

  const [dims, setDims] = useState({ W: 1440, H: 900 });
  const [prefersReduced, setPrefersReduced] = useState(false);

  // Elapsed animation state driven by requestAnimationFrame once entrance starts
  const [animTime, setAnimTime] = useState(0);
  const [scrollP, setScrollP] = useState(0);

  // Notify Loader immediately so there is no artificial 3D wait
  useEffect(() => {
    onReady3D();
    const img = new Image();
    img.onload = () => setPlaneSpriteReady(true);
    img.src = STICKER_SHEET_URL;
  }, [onReady3D]);

  // Responsive scaling measurements & reduced motion sync after hydration
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPrefersReduced(true);
      setAnimTime(12);
    }
    const updateDims = () => {
      setDims({ W: window.innerWidth, H: window.innerHeight });
    };
    updateDims();
    window.addEventListener('resize', updateDims, { passive: true });
    return () => window.removeEventListener('resize', updateDims);
  }, []);

  const scale = useMemo(() => computeScaleVars(dims.W, dims.H), [dims.W, dims.H]);

  // Animation clock & per-card physics inertia loop
  const displayedPosesRef = useRef<Array<[number, number, number, number, number]>>(
    HERO_CARDS.map((_, i) => {
      const fan = computeFanPose(i, dims.W, dims.H, scale.cw, scale.isMobile);
      return [fan[0], dims.H + scale.cw * 1.2, fan[2] + 8, 1, 0];
    })
  );
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReduced) {
      setAnimTime(12);
      return;
    }
    if (!entranceStarted) return;

    let rafId = 0;
    let prevNow = performance.now();
    if (startTimeRef.current === null) {
      startTimeRef.current = prevNow;
    }

    const tick = (now: number) => {
      const dt = Math.min(now - prevNow, 64);
      prevNow = now;
      const elapsed = (now - (startTimeRef.current ?? now)) / 1000;
      setAnimTime(elapsed);

      // Compute hero scroll progress p over the brief 42svh hero release
      const sec = sectionRef.current;
      let p = 0;
      if (sec) {
        const rect = sec.getBoundingClientRect();
        const scrollable = Math.max(1, sec.offsetHeight - dims.H);
        p = clamp(-rect.top / scrollable, 0, 1);
      }
      setScrollP(p);

      // Update paper plane Catmull-Rom flight (0.14s -> 1.08s)
      const planeEl = planeRef.current;
      if (planeEl) {
        if (elapsed < PLANE_START_DELAY || elapsed > PLANE_END_TIME + 0.08) {
          planeEl.style.opacity = '0';
          planeEl.style.visibility = 'hidden';
        } else {
          planeEl.style.visibility = 'visible';
          // Determine landing point on the first icon slot (or sensible center-left fallback)
          let landX = dims.W * 0.34;
          let landY = dims.H * (scale.isMobile ? 0.25 : 0.3);
          if (firstIconRef.current) {
            const r = firstIconRef.current.getBoundingClientRect();
            if (r.width > 0) {
              landX = r.left + r.width / 2;
              landY = r.top + r.height / 2;
            }
          }

          const landXPct = (landX / dims.W) * 100;
          const landYPct = (landY / dims.H) * 100;
          const pts: Array<[number, number, number]> = [
            ...PLANE_WAYPOINTS,
            [PLANE_END_TIME - PLANE_START_DELAY, landXPct, landYPct],
          ];

          const localT = elapsed - PLANE_START_DELAY;
          const totalFlight = PLANE_END_TIME - PLANE_START_DELAY;

          if (localT <= totalFlight) {
            let seg = 0;
            while (seg < pts.length - 2 && localT > pts[seg + 1][0]) seg++;
            const t0 = pts[seg][0];
            const t1 = pts[seg + 1][0];
            const uSeg = clamp((localT - t0) / Math.max(0.001, t1 - t0), 0, 1);

            const p0 = pts[Math.max(0, seg - 1)];
            const p1 = pts[seg];
            const p2 = pts[seg + 1];
            const p3 = pts[Math.min(pts.length - 1, seg + 2)];

            const xPct = catmullRom(p0[1], p1[1], p2[1], p3[1], uSeg);
            const yPct = catmullRom(p0[2], p1[2], p2[2], p3[2], uSeg);

            const uAhead = Math.min(1, uSeg + 0.04);
            const xNext = catmullRom(p0[1], p1[1], p2[1], p3[1], uAhead);
            const yNext = catmullRom(p0[2], p1[2], p2[2], p3[2], uAhead);

            const dx = (xNext - xPct) * dims.W;
            const dy = (yNext - yPct) * dims.H;
            const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 18;

            const px = (xPct / 100) * dims.W;
            const py = (yPct / 100) * dims.H;
            const fadeOut =
              localT > totalFlight - 0.06
                ? clamp(1 - (localT - (totalFlight - 0.06)) / 0.06, 0, 1)
                : 1;
            const sc =
              localT > totalFlight - 0.06
                ? 1 - 0.4 * clamp((localT - (totalFlight - 0.06)) / 0.06, 0, 1)
                : 1;

            planeEl.style.opacity = String(fadeOut);
            planeEl.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(
              1
            )}deg) scale(${sc.toFixed(3)})`;
          } else {
            const fadeT = clamp((localT - totalFlight) / 0.06, 0, 1);
            planeEl.style.opacity = String(1 - fadeT);
            planeEl.style.transform = `translate3d(${landX}px, ${landY}px, 0) translate(-50%, -50%) scale(${(
              1 -
              0.4 * fadeT
            ).toFixed(3)})`;
          }
        }
      }

      // Update 6 Hero Cards (rise on load, then fan -> scatter with per-card inertia)
      const scatterBlend = easeInOutCubic(clamp((p - 0.02) / 0.86, 0, 1));

      for (let i = 0; i < HERO_CARDS.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const fanPose = computeFanPose(i, dims.W, dims.H, scale.cw, scale.isMobile);
        const scatterPose = computeScatterPose(i, dims.W, dims.H, scale.isMobile);

        // Target pose blended by scroll
        const tx = fanPose[0] + (scatterPose[0] - fanPose[0]) * scatterBlend;
        const ty = fanPose[1] + (scatterPose[1] - fanPose[1]) * scatterBlend;
        const trot = fanPose[2] + (scatterPose[2] - fanPose[2]) * scatterBlend;
        const topa = fanPose[4] + (scatterPose[4] - fanPose[4]) * scatterBlend;

        const riseDelay = CARD_RISE_DELAYS[i] ?? 0.4;
        const riseElapsed = elapsed - riseDelay;

        if (riseElapsed < 0 && p < 0.01) {
          displayedPosesRef.current[i] = [fanPose[0], dims.H + scale.cw * 1.25, fanPose[2] + 8, 1, 0];
        } else if (riseElapsed >= 0 && riseElapsed < 0.7 && p < 0.02) {
          const prog = easeOutBack(riseElapsed / 0.7, 1.15);
          const startY = dims.H + scale.cw * 1.25;
          const curY = startY + (ty - startY) * prog;
          const curRot = fanPose[2] + 8 - 8 * clamp(riseElapsed / 0.7, 0, 1);
          const curOpa = clamp(riseElapsed / 0.22, 0, 1);
          displayedPosesRef.current[i] = [tx, curY, curRot, 1, curOpa];
        } else if (p < 0.01) {
          displayedPosesRef.current[i] = [tx, ty, trot, 1, topa];
        } else {
          // Per-card staggered inertia
          const w = 0.055 + (i % 4) * 0.008;
          const k = 1 - Math.pow(1 - w, dt / 16.67);
          const cur = displayedPosesRef.current[i];
          cur[0] += (tx - cur[0]) * k;
          cur[1] += (ty - cur[1]) * k;
          cur[2] += (trot - cur[2]) * k;
          cur[3] = 1;
          cur[4] += (topa - cur[4]) * k;
        }

        const [cx, cy, crot, cscale, copa] = displayedPosesRef.current[i];
        el.style.opacity = copa.toFixed(3);
        el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) rotate(${crot.toFixed(
          2
        )}deg) scale(${cscale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [entranceStarted, prefersReduced, dims.W, dims.H, scale.cw, scale.isMobile]);

  // Compute Icon-to-Letter morph state from animTime
  const totalChars = HEADLINE_CHARS.length; // 17 ("Ideas into Impact")
  const morphElapsed = Math.max(0, animTime - MORPH_START_TIME);
  const morphDone = prefersReduced || animTime >= MORPH_START_TIME + totalChars * MORPH_STEP_DUR;
  const currentStep = morphDone ? totalChars : Math.floor(morphElapsed / MORPH_STEP_DUR);
  const stepFrac = morphDone ? 1 : (morphElapsed % MORPH_STEP_DUR) / MORPH_STEP_DUR;

  const lettersVisible = morphDone ? totalChars : clamp(currentStep + 1, 0, totalChars);

  const prevIconsLeft = morphDone
    ? 0
    : animTime < ICONS_REVEAL_TIME
    ? 0
    : Math.ceil((7 * Math.max(0, totalChars - currentStep)) / totalChars);
  const nextIconsLeft = morphDone
    ? 0
    : animTime < MORPH_START_TIME
    ? 7
    : Math.ceil((7 * Math.max(0, totalChars - (currentStep + 1))) / totalChars);

  // Index of the icon currently squashing/consuming during this step (if any)
  const consumingIconIdx =
    !morphDone && animTime >= MORPH_START_TIME && nextIconsLeft < prevIconsLeft
      ? 7 - prevIconsLeft
      : -1;

  // Headline fades out cleanly before hitting the top fixed header on scroll
  const headlineOpacity = prefersReduced ? 1 : clamp(1 - (scrollP - 0.08) / 0.35, 0, 1);
  const headlineTranslateY = prefersReduced ? 0 : -scrollP * 38;
  const ctaReveal = prefersReduced
    ? 1
    : easeOutCubic(clamp((animTime - 1.45) / 0.65, 0, 1));
  const ctaScrollOpacity = prefersReduced ? 1 : clamp(1 - (scrollP - 0.04) / 0.28, 0, 1);

  const iconSize = scale.ic;
  const iconGap = iconSize * 0.2;
  const letterToIconGap = iconGap * 1.6;

  // Card dimensions
  const cw = scale.cw;
  const ch = cw * 1.32;
  const cardRadius = cw * 0.075;

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="X.MAX Digital Marketing Hero"
      className={prefersReduced ? 'relative w-full min-h-[680px]' : 'relative w-full h-[142svh]'}
      style={{
        backgroundColor: '#FFFFFF',
        fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
      }}
    >
      {/* Sticky Hero Viewport Stage */}
      <div
        className={
          prefersReduced
            ? 'relative w-full min-h-[680px] overflow-hidden flex flex-col justify-between'
            : 'sticky top-0 w-full h-[100svh] overflow-hidden'
        }
        style={{
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 86%, #FFFFFF 100%)',
        }}
      >
        {/* Subtle Red & White Studio Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 64% 46% at 50% 34%, rgba(197, 0, 34,0.045) 0%, rgba(255,255,255,0) 75%)',
          }}
        />

        {/* Flying Paper Plane (Catmull-Rom flight -> lands on first icon) */}
        <div
          ref={planeRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30 opacity-0"
          style={{
            width: `${Math.max(38, 62 * scale.u)}px`,
            height: `${Math.max(38, 62 * scale.u)}px`,
            visibility: 'hidden',
          }}
        >
          {planeSpriteReady ? (
            <div
              className="w-full h-full"
              style={{
                backgroundImage: `url("${STICKER_SHEET_URL}")`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: '336.7% 492.61%',
                backgroundPosition: '84.5% 76.91%',
                filter: 'grayscale(1) contrast(1.1) drop-shadow(0 8px 14px rgba(0, 0, 0,0.18))',
              }}
            />
          ) : (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-md">
              <path
                d="M6 25L42 8L28 40L21 27L6 25Z"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path d="M42 8L21 27" stroke="#C50022" strokeWidth="2.2" />
            </svg>
          )}
        </div>

        {/* Center Hero Headline + Subline + CTA */}
        <div
          className="relative z-20 flex flex-col items-center text-center px-4"
          style={{
            paddingTop: scale.isMobile ? '22svh' : '25svh',
            opacity: headlineOpacity,
            transform: `translate3d(0, ${headlineTranslateY.toFixed(1)}px, 0)`,
            transition: prefersReduced ? 'none' : undefined,
          }}
        >
          {/* Assembling Headline Holder */}
          <h1
            aria-label={HEADLINE_TEXT}
            className="m-0 select-none flex items-center justify-center"
            style={{
              fontSize: `${scale.hfs}px`,
              fontWeight: 560,
              letterSpacing: '-0.035em',
              lineHeight: 1,
              color: '#000000',
              minHeight: `${scale.hfs * 1.06}px`,
            }}
          >
            <div
              ref={headlineRowRef}
              className="inline-flex items-center justify-center whitespace-nowrap"
              style={{
                transition: 'transform 0.22s cubic-bezier(.25,.75,.2,1)',
              }}
            >
              {/* Typed / Wiped Characters */}
              {HEADLINE_CHARS.map((ch, idx) => {
                if (idx >= lettersVisible && !morphDone) return null;

                const isCurrentWiping = !morphDone && idx === currentStep;
                const wipePct = isCurrentWiping
                  ? clamp((stepFrac - 0.32) / 0.58, 0, 1) * 100
                  : 100;

                // "into" (indices 6..9) muted charcoal, "Impact" (indices 11..16) brand red
                const isMutedWord = idx >= 6 && idx <= 9;
                const isImpactWord = idx >= 11;

                return (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="inline-block"
                    style={{
                      color: isImpactWord ? '#C50022' : isMutedWord ? '#71717A' : '#000000',
                      clipPath:
                        isCurrentWiping && wipePct < 100
                          ? `inset(0 ${(100 - wipePct).toFixed(1)}% 0 0)`
                          : undefined,
                      minWidth: ch === ' ' ? '0.26em' : undefined,
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}

              {/* 7 Coastal-Style Digital Marketing Pixel Icons */}
              {!morphDone && animTime >= ICONS_REVEAL_TIME && (
                <span
                  aria-hidden="true"
                  className="inline-flex items-center"
                  style={{
                    marginLeft: lettersVisible > 0 ? `${letterToIconGap}px` : '0px',
                    gap: `${iconGap}px`,
                  }}
                >
                  {PIXEL_ICONS.map((icon, i) => {
                    const isConsumedAlready =
                      animTime >= MORPH_START_TIME && i < 7 - prevIconsLeft;
                    if (isConsumedAlready) return null;

                    // Pop-in timing for icons 1..6 after plane lands at 1.08s
                    let popScale = 1;
                    let popOpacity = 1;
                    if (i > 0) {
                      const iconStart = ICONS_REVEAL_TIME + 0.03 + (i - 1) * 0.07;
                      const iconLocal = animTime - iconStart;
                      if (iconLocal < 0) {
                        popScale = 0;
                        popOpacity = 0;
                      } else {
                        popScale = easeOutBack(iconLocal / 0.32, 1.35);
                        popOpacity = clamp(iconLocal / 0.12, 0, 1);
                      }
                    }

                    // Squash-to-ink morph if this icon is currently being consumed
                    let squashX = 1;
                    let squashY = 1;
                    let squashRot = 0;
                    let brightness = 1;
                    let widthFactor = 1;

                    if (i === consumingIconIdx) {
                      if (stepFrac < 0.45) {
                        const u = stepFrac / 0.45;
                        squashY = 1 - 0.84 * u;
                        squashX = 1 + 0.25 * u;
                        squashRot = -28 * u;
                        brightness = 1 - u;
                      } else {
                        const u = (stepFrac - 0.45) / 0.55;
                        squashY = 0.16;
                        squashX = 1.25;
                        squashRot = -28 - 62 * u;
                        brightness = 0;
                        popOpacity *= 1 - u;
                        widthFactor = 1 - easeInOutCubic(u);
                      }
                    }

                    return (
                      <span
                        key={icon.name}
                        ref={i === 0 ? firstIconRef : undefined}
                        className="inline-flex items-center justify-center shrink-0 overflow-visible"
                        style={{
                          width: `${iconSize * widthFactor}px`,
                          height: `${iconSize}px`,
                          opacity: popOpacity,
                          transform: `scale(${(popScale * squashX).toFixed(3)}, ${(
                            popScale * squashY
                          ).toFixed(3)}) rotate(${squashRot.toFixed(1)}deg)`,
                          filter: brightness < 1 ? `brightness(${brightness.toFixed(2)})` : undefined,
                          transformOrigin: 'center center',
                        }}
                      >
                        <svg
                          viewBox="0 0 9 9"
                          shapeRendering="crispEdges"
                          className="w-full h-full block shrink-0"
                        >
                          {icon.grid.map((row, rIdx) =>
                            Array.from(row).map((cell, cIdx) => {
                              const fill = PIXEL_PALETTE[cell];
                              if (!fill) return null;
                              return (
                                <rect
                                  key={`${rIdx}-${cIdx}`}
                                  x={cIdx}
                                  y={rIdx}
                                  width={1.02}
                                  height={1.02}
                                  fill={fill}
                                />
                              );
                            })
                          )}
                        </svg>
                      </span>
                    );
                  })}
                </span>
              )}
            </div>
          </h1>

          {/* Subtitle & Conversion CTA Pill */}
          <div
            className="mt-4 sm:mt-5 flex flex-col items-center gap-4 max-w-[560px]"
            style={{
              opacity: ctaReveal * ctaScrollOpacity,
              transform: `translate3d(0, ${(1 - ctaReveal) * 14}px, 0)`,
              pointerEvents: ctaReveal > 0.25 && ctaScrollOpacity > 0.2 ? 'auto' : 'none',
            }}
          >
            <p
              className="text-[14.5px] sm:text-[16.5px] md:text-[18px] leading-[1.45] tracking-[-0.01em] font-normal"
              style={{ color: '#52525B' }}
            >
              Performance ad creatives, Meta &amp; Google Ads, high-retention Reels, and conversion funnels built to scale revenue.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onExploreClick}
                className="group inline-flex items-center gap-2 h-[42px] sm:h-[44px] px-5 rounded-[12px] bg-[#000000] hover:bg-[#C50022] text-white text-[14px] font-medium transition-all duration-200 cursor-pointer shadow-[0_8px_20px_rgba(0, 0, 0,0.16)] hover:scale-[1.03] active:scale-[0.98]"
              >
                <span>Explore Rate Card</span>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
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

              {onTestToolsClick && (
                <button
                  type="button"
                  onClick={onTestToolsClick}
                  className="inline-flex items-center gap-1.5 h-[42px] sm:h-[44px] px-4 rounded-[12px] bg-white hover:bg-[#000000] hover:text-white text-[#000000] border border-[#000000]/15 text-[14px] font-medium transition-all duration-200 cursor-pointer"
                >
                  <span>Test Live Tools</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C50022]" />
                </button>
              )}
            </div>

            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-[#71717A]">
              META ADS · GOOGLE ADS · REELS · SEO · CONVERSION FUNNELS
            </p>
          </div>
        </div>

        {/* Bottom Fan of 6 Digital Marketing Creative Cards */}
        <div
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          aria-label="Featured X.MAX digital marketing campaign cards"
        >
          {HERO_CARDS.map((card, i) => {
            const isHovered = hoveredCard === i;
            const staticPose = prefersReduced
              ? computeFanPose(i, dims.W, dims.H, cw, scale.isMobile)
              : null;

            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                onMouseEnter={() => setHoveredCard(i)}
                onMouseLeave={() => setHoveredCard(null)}
                className="pointer-events-auto absolute left-0 top-0 will-change-transform cursor-pointer group"
                style={{
                  width: `${cw}px`,
                  height: `${ch}px`,
                  marginLeft: `${-0.5 * cw}px`,
                  marginTop: `${-0.66 * cw}px`,
                  borderRadius: `${cardRadius}px`,
                  opacity: staticPose ? staticPose[4] : 0,
                  transform: staticPose
                    ? `translate3d(${staticPose[0]}px, ${staticPose[1]}px, 0) rotate(${staticPose[2]}deg)`
                    : `translate3d(${dims.W * 0.5}px, ${dims.H + cw * 1.25}px, 0)`,
                }}
              >
                <div
                  className="relative w-full h-full overflow-hidden bg-[#000000] transition-transform duration-300 ease-out"
                  style={{
                    borderRadius: `${cardRadius}px`,
                    boxShadow: `0 ${cw * 0.03}px ${cw * 0.09}px rgba(0, 0, 0,0.18), inset 0 0 0 1px rgba(255,255,255,0.35)`,
                    transform: isHovered ? 'translateY(-14px) scale(1.045)' : 'translateY(0) scale(1)',
                  }}
                >
                  <img
                    src={card.src}
                    alt={card.title}
                    className="w-full h-full object-cover select-none"
                    draggable={false}
                  />

                  {/* Subtle hover label pill */}
                  <div
                    className={`absolute inset-x-2.5 bottom-2.5 rounded-[8px] bg-[#000000]/92 backdrop-blur-md px-2.5 py-1.5 text-left transition-all duration-200 ${
                      isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                    }`}
                  >
                    <p className="font-mono text-[9px] uppercase tracking-wider text-[#C50022] leading-tight font-semibold">
                      {card.tag}
                    </p>
                    <p className="text-[11px] font-medium text-white truncate leading-snug">
                      {card.title}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
