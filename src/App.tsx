import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// =========================================================================
// 1. TYPES & PRESET LIBRARY (Iconic Camera & Film Approximations)
// =========================================================================

interface PresetParams {
  exp?: number;
  con?: number;
  sat?: number;
  vib?: number;
  temp?: number;
  tint?: number;
  fade?: number;
  hi?: number;
  sh?: number;
  sTone?: [number, number, number];
  mTone?: [number, number, number];
  hTone?: [number, number, number];
  bw?: boolean;
  bwFilter?: [number, number, number];
  grain?: number;
  vig?: number;
  vignette?: number;
  halation?: number;
}

interface Preset {
  id: string;
  brand: string;
  name: string;
  desc: string;
  swatch: string;
  p: PresetParams;
}

interface Adjustments {
  intensity: number;
  exposure: number;
  contrast: number;
  warmth: number;
  fade: number;
  grain: number;
  vignette: number;
}

type ViewMode = 'split' | 'side' | 'full';
type SampleType = 'street' | 'neon' | 'coast';
type ExportFormat = 'image/jpeg' | 'image/png' | 'image/webp';

const DEFAULT_ADJUSTMENTS: Adjustments = {
  intensity: 100,
  exposure: 0,
  contrast: 0,
  warmth: 0,
  fade: 0,
  grain: 0,
  vignette: 0,
};

const BRANDS = ['All', 'Favorites', 'Leica', 'Fujifilm', 'Ricoh', 'Canon', 'Olympus', 'Film', 'Custom'];

const DEFAULT_PRESETS: Preset[] = [
  // --- LEICA (M / Q / Looks) ---
  { id: 'leica-std', brand: 'Leica', name: 'Leica Standard', desc: 'Balanced micro-contrast and clean, honest color rendition.', swatch: 'linear-gradient(135deg,#2a2a2a,#7a7a7a,#d4d0c8)', p: { con: 10, sat: 4, temp: 2, hi: -6, sh: -4, vig: 8 } },
  { id: 'leica-nat', brand: 'Leica', name: 'Leica Natural', desc: 'Soft organic tonal transitions designed for natural light.', swatch: 'linear-gradient(135deg,#3b3a36,#8c887d,#e0dcd1)', p: { con: 2, sat: -6, temp: 4, hi: -10, sh: 6, fade: 4 } },
  { id: 'leica-viv', brand: 'Leica', name: 'Leica Vivid', desc: 'Rich Leica depth with punchy reds and crisp sky blues.', swatch: 'linear-gradient(135deg,#1d3557,#d62828,#f4a261)', p: { con: 18, sat: 22, vib: 14, sh: -8, hi: -4, vig: 10 } },
  { id: 'leica-mono', brand: 'Leica', name: 'Leica Monochrome', desc: 'Classic silver-gelatin B&W with luminous midtones.', swatch: 'linear-gradient(135deg,#111,#666,#eee)', p: { bw: true, bwFilter: [0.34, 0.56, 0.10], con: 18, hi: -6, sh: -6, grain: 8, vig: 12 } },
  { id: 'leica-mono-hc', brand: 'Leica', name: 'Leica Monochrome HC', desc: 'Deep inky shadows and dramatic high-contrast silver.', swatch: 'linear-gradient(135deg,#000,#333,#fff)', p: { bw: true, bwFilter: [0.42, 0.48, 0.10], con: 42, sh: -24, hi: 8, grain: 14, vig: 20 } },
  { id: 'leica-contemp', brand: 'Leica', name: 'Look: Contemporary', desc: 'Clean editorial cool-neutral shadows with crisp highlights.', swatch: 'linear-gradient(135deg,#1f2937,#64748b,#e2e8f0)', p: { con: 14, sat: -10, temp: -6, sTone: [-4, 0, 8], hTone: [4, 2, -2], fade: 6, vig: 10 } },
  { id: 'leica-classic', brand: 'Leica', name: 'Look: Classic', desc: 'Timeless muted warm look inspired by classic M-series rangefinders.', swatch: 'linear-gradient(135deg,#2b2118,#7f5539,#ddb892)', p: { con: 12, sat: -14, temp: 10, fade: 12, sTone: [6, 2, -4], hTone: [8, 4, -4], grain: 10, vig: 14 } },
  { id: 'leica-eternal', brand: 'Leica', name: 'Look: Eternal', desc: 'Gentle cinematic contrast with lifted shadows and warm air.', swatch: 'linear-gradient(135deg,#283618,#606c38,#fefae0)', p: { con: -6, sat: -18, temp: 8, fade: 18, sTone: [0, 4, 2], hTone: [10, 6, -4], grain: 8 } },
  { id: 'leica-brass', brand: 'Leica', name: 'Look: Brass', desc: 'Signature golden-bronze patina reminiscent of aged brass M bodies.', swatch: 'linear-gradient(135deg,#261c0f,#8d6e3f,#e6c88a)', p: { con: 14, sat: -16, temp: 18, sTone: [10, 6, -6], mTone: [8, 4, -6], hTone: [14, 10, -8], fade: 8, vig: 16 } },
  { id: 'leica-teal', brand: 'Leica', name: 'Look: Teal', desc: 'Deep cyan-teal shadows paired with balanced warm skin tones.', swatch: 'linear-gradient(135deg,#0d3b46,#1f6f78,#e8b48a)', p: { con: 16, sat: -6, temp: 4, sTone: [-12, 8, 12], hTone: [10, 4, -6], fade: 6, vig: 14 } },
  { id: 'leica-selenium', brand: 'Leica', name: 'Look: Selenium', desc: 'Subtle cool-plum darkroom selenium toning on monochrome.', swatch: 'linear-gradient(135deg,#18141c,#53495a,#e5e2e8)', p: { bw: true, bwFilter: [0.35, 0.50, 0.15], con: 20, sTone: [4, -4, 10], hTone: [2, 0, 4], grain: 10, vig: 14 } },
  { id: 'leica-sepia', brand: 'Leica', name: 'Look: Sepia', desc: 'Warm archival darkroom print with restrained amber cast.', swatch: 'linear-gradient(135deg,#2b1d12,#7a593d,#e6d4bf)', p: { bw: true, bwFilter: [0.38, 0.52, 0.10], con: 10, sTone: [14, 6, -8], hTone: [16, 8, -10], fade: 8, grain: 12 } },
  { id: 'leica-blue', brand: 'Leica', name: 'Look: Blue', desc: 'Deep atmospheric cobalt cast for moody urban minimalism.', swatch: 'linear-gradient(135deg,#0f172a,#1e3a8a,#cbd5e1)', p: { con: 16, sat: -26, temp: -18, sTone: [-8, 0, 18], hTone: [-4, 2, 12], vig: 16 } },
  { id: 'leica-silver', brand: 'Leica', name: 'Look: Silver', desc: 'Refined platinum-silver monochrome with airy highlights.', swatch: 'linear-gradient(135deg,#1c1c1e,#8e8e93,#f5f5f7)', p: { bw: true, bwFilter: [0.30, 0.55, 0.15], con: 8, fade: 10, hi: 6, sTone: [-2, 0, 4], grain: 6 } },
  { id: 'leica-m9', brand: 'Leica', name: 'M9 CCD Sensor', desc: 'Iconic Kodak CCD look: rich warm shadows and deep Kodachrome reds.', swatch: 'linear-gradient(135deg,#2d1414,#b23a2c,#e9b44c)', p: { con: 20, sat: 16, temp: 8, sTone: [8, 0, -4], mTone: [6, 2, -2], hTone: [10, 4, -6], sh: -10, vig: 14 } },
  { id: 'leica-m8-bw', brand: 'Leica', name: 'M8 B&W (IR Grit)', desc: 'Gritty high-contrast silver inspired by the M8 CCD sensor.', swatch: 'linear-gradient(135deg,#080808,#4f4f4f,#ebebeb)', p: { bw: true, bwFilter: [0.55, 0.35, 0.10], con: 34, sh: -18, grain: 22, vig: 18 } },
  { id: 'leica-m10r', brand: 'Leica', name: 'M10-R Clean', desc: 'High-dynamic-range clarity with restrained natural color.', swatch: 'linear-gradient(135deg,#1e2022,#6c757d,#f0efe9)', p: { con: 6, sat: 2, hi: -14, sh: 10, temp: 2 } },
  { id: 'leica-m11p', brand: 'Leica', name: 'M11-P Micro-Contrast', desc: 'Crisp three-dimensional pop with refined shadow discipline.', swatch: 'linear-gradient(135deg,#141414,#5c636a,#e8e6e1)', p: { con: 18, vib: 10, hi: -12, sh: -6, vig: 10 } },
  { id: 'leica-q3', brand: 'Leica', name: 'Q3 Film Look', desc: 'Warm contemporary street look tuned for golden hour.', swatch: 'linear-gradient(135deg,#2a2420,#8f6f52,#ebd5b3)', p: { con: 14, sat: 6, temp: 10, fade: 6, sTone: [-2, 0, 6], hTone: [10, 4, -4], grain: 6, vig: 12 } },

  // --- FUJIFILM (X / GFX) ---
  { id: 'fuji-provia', brand: 'Fujifilm', name: 'Provia / Standard', desc: 'Balanced everyday color reproduction with faithful greens and blues.', swatch: 'linear-gradient(135deg,#1b4332,#40916c,#d8f3dc)', p: { con: 8, sat: 8, vib: 6, hi: -4, sh: -4 } },
  { id: 'fuji-velvia', brand: 'Fujifilm', name: 'Velvia / Vivid', desc: 'High-saturation slide film with electric greens and deep contrast.', swatch: 'linear-gradient(135deg,#0b3954,#087e8b,#ff5a5f)', p: { con: 24, sat: 34, vib: 18, sh: -12, hi: 2, vig: 12 } },
  { id: 'fuji-astia', brand: 'Fujifilm', name: 'Astia / Soft', desc: 'Subdued contrast with flattering skin tones and soft pastel color.', swatch: 'linear-gradient(135deg,#5e503f,#c6ac8f,#f2e9e4)', p: { con: -4, sat: 4, temp: 4, hi: -10, sh: 10, hTone: [6, 2, 0] } },
  { id: 'fuji-cc', brand: 'Fujifilm', name: 'Classic Chrome', desc: 'Muted documentary tones, desaturated skies and deep shadows.', swatch: 'linear-gradient(135deg,#264653,#2a9d8f,#e9c46a)', p: { con: 16, sat: -22, temp: 6, sh: -10, sTone: [-6, 2, 8], hTone: [10, 6, -4], fade: 6, grain: 8, vig: 12 } },
  { id: 'fuji-cn', brand: 'Fujifilm', name: 'Classic Negative', desc: 'Superia-inspired hard contrast, teal-green shadows & warm reds.', swatch: 'linear-gradient(135deg,#163832,#d46a43,#f3d8b1)', p: { con: 24, sat: -6, temp: 8, sh: -14, sTone: [-8, 10, 6], hTone: [14, 6, -8], fade: 6, grain: 14, vig: 14 } },
  { id: 'fuji-nn', brand: 'Fujifilm', name: 'Nostalgic Neg', desc: 'Amber highlights and rich warm shadows inspired by 1970s prints.', swatch: 'linear-gradient(135deg,#3d261a,#b5651d,#f4c07a)', p: { con: 14, sat: 6, temp: 18, sTone: [6, 2, -6], hTone: [18, 10, -10], fade: 10, halation: 0.25, grain: 12, vig: 14 } },
  { id: 'fuji-reala', brand: 'Fujifilm', name: 'Reala Ace', desc: 'Faithful neutral colors paired with hard tonal separation.', swatch: 'linear-gradient(135deg,#1d2d44,#5c80bc,#e6e8e6)', p: { con: 18, sat: 2, temp: -2, hi: -6, sh: -8, vig: 8 } },
  { id: 'fuji-pronh', brand: 'Fujifilm', name: 'Pro Neg. Hi', desc: 'Slightly punchier portrait negative for sculpted light.', swatch: 'linear-gradient(135deg,#363537,#8a716a,#e8d5c4)', p: { con: 14, sat: -8, temp: 4, sTone: [2, 2, 4], hTone: [6, 4, -2] } },
  { id: 'fuji-prons', brand: 'Fujifilm', name: 'Pro Neg. Std', desc: 'Low-contrast studio portrait film with wide tonal latitude.', swatch: 'linear-gradient(135deg,#464646,#9e9589,#ebe6df)', p: { con: -10, sat: -12, temp: 4, fade: 8, hi: -12, sh: 12 } },
  { id: 'fuji-eterna', brand: 'Fujifilm', name: 'Eterna / Cinema', desc: 'Low contrast, soft desaturated cinema stock with lifted blacks.', swatch: 'linear-gradient(135deg,#1f2d2d,#4e6e6e,#cfd8d7)', p: { con: -12, sat: -26, fade: 18, sTone: [-4, 4, 6], hTone: [4, 4, 0], hi: -14, sh: 12 } },
  { id: 'fuji-ebb', brand: 'Fujifilm', name: 'Eterna Bleach Bypass', desc: 'Gritty high-contrast silver-retained cinema look.', swatch: 'linear-gradient(135deg,#141819,#576063,#c9cccb)', p: { con: 34, sat: -48, fade: 8, sh: -16, hi: 8, grain: 16, vig: 18 } },
  { id: 'fuji-acros', brand: 'Fujifilm', name: 'Acros (Std)', desc: 'Ultra-fine grain, rich blacks and luminous Fujifilm B&W curve.', swatch: 'linear-gradient(135deg,#0d0d0d,#555,#efefef)', p: { bw: true, bwFilter: [0.33, 0.56, 0.11], con: 24, sh: -12, grain: 10, vig: 10 } },
  { id: 'fuji-acros-ye', brand: 'Fujifilm', name: 'Acros + Ye Filter', desc: 'Slightly darkened skies and bright skin tones.', swatch: 'linear-gradient(135deg,#111,#6b6656,#f2efe4)', p: { bw: true, bwFilter: [0.45, 0.50, 0.05], con: 26, sh: -12, grain: 10 } },
  { id: 'fuji-acros-r', brand: 'Fujifilm', name: 'Acros + R Filter', desc: 'Dramatic black skies and strong cloud contrast.', swatch: 'linear-gradient(135deg,#050505,#4a3f3f,#f5f5f5)', p: { bw: true, bwFilter: [0.65, 0.30, 0.05], con: 30, sh: -16, grain: 12 } },
  { id: 'fuji-acros-g', brand: 'Fujifilm', name: 'Acros + G Filter', desc: 'Enhanced foliage separation and soft portrait skin.', swatch: 'linear-gradient(135deg,#121712,#526152,#ececec)', p: { bw: true, bwFilter: [0.22, 0.68, 0.10], con: 24, sh: -10, grain: 10 } },
  { id: 'fuji-mono', brand: 'Fujifilm', name: 'Monochrome (Std)', desc: 'Balanced classic digital black and white.', swatch: 'linear-gradient(135deg,#1a1a1a,#6e6e6e,#dcdcdc)', p: { bw: true, bwFilter: [0.33, 0.55, 0.12], con: 14, grain: 6 } },
  { id: 'fuji-mono-ye', brand: 'Fujifilm', name: 'Monochrome + Ye', desc: 'Gentle sky contrast with natural luminance.', swatch: 'linear-gradient(135deg,#1c1c1a,#747264,#e3e1d6)', p: { bw: true, bwFilter: [0.46, 0.49, 0.05], con: 16, grain: 6 } },
  { id: 'fuji-mono-r', brand: 'Fujifilm', name: 'Monochrome + R', desc: 'Bold architectural B&W with crisp highlights.', swatch: 'linear-gradient(135deg,#0e0d0d,#594f4f,#ebebeb)', p: { bw: true, bwFilter: [0.64, 0.31, 0.05], con: 20, grain: 8 } },
  { id: 'fuji-mono-g', brand: 'Fujifilm', name: 'Monochrome + G', desc: 'Soft contrast ideal for portraits and forests.', swatch: 'linear-gradient(135deg,#161b16,#5c6b5c,#e0e5e0)', p: { bw: true, bwFilter: [0.20, 0.70, 0.10], con: 14, grain: 6 } },
  { id: 'fuji-sepia', brand: 'Fujifilm', name: 'Fuji Sepia', desc: 'Classic warm brown monochrome tone.', swatch: 'linear-gradient(135deg,#2e2115,#806043,#e8d9c5)', p: { bw: true, bwFilter: [0.35, 0.55, 0.10], con: 10, sTone: [12, 6, -8], hTone: [14, 8, -10], fade: 8 } },

  // --- RICOH (GR) ---
  { id: 'ricoh-pos', brand: 'Ricoh', name: 'GR Positive Film', desc: 'Iconic punchy GR street look with deep shadows & rich colors.', swatch: 'linear-gradient(135deg,#1a1c20,#c84b31,#ecdbba)', p: { con: 28, sat: 14, sh: -14, sTone: [-4, 4, 8], hTone: [8, 4, -4], vig: 18, grain: 10 } },
  { id: 'ricoh-neg', brand: 'Ricoh', name: 'GR Negative Film', desc: 'Soft faded street negative with nostalgic warmth.', swatch: 'linear-gradient(135deg,#2b3a42,#7c98ab,#eddcd2)', p: { con: -2, sat: -16, temp: 8, fade: 14, sTone: [-4, 6, 8], hTone: [12, 6, -6], grain: 12, vig: 12 } },
  { id: 'ricoh-hcbw', brand: 'Ricoh', name: 'GR Hi-Contrast B&W', desc: 'Daido Moriyama-inspired gritty, high-contrast street B&W.', swatch: 'linear-gradient(135deg,#000,#262626,#ffffff)', p: { bw: true, bwFilter: [0.40, 0.45, 0.15], con: 48, sh: -26, grain: 28, vig: 24 } },
  { id: 'ricoh-bleach', brand: 'Ricoh', name: 'GR Bleach Bypass', desc: 'Harsh desaturated metallic street contrast.', swatch: 'linear-gradient(135deg,#121417,#525861,#d0d5db)', p: { con: 32, sat: -44, sTone: [-6, 0, 4], grain: 16, vig: 18 } },
  { id: 'ricoh-cross', brand: 'Ricoh', name: 'GR Cross Process', desc: 'Experimental green-cyan shadows and amber highlights.', swatch: 'linear-gradient(135deg,#0b4f4a,#3c8c7e,#f2d479)', p: { con: 20, sat: 10, sTone: [-12, 14, 10], hTone: [16, 12, -12], grain: 12 } },
  { id: 'ricoh-retro', brand: 'Ricoh', name: 'GR Retro', desc: 'Faded warm vintage snapshot with lifted shadows.', swatch: 'linear-gradient(135deg,#3d3024,#9c8266,#ebdecb)', p: { con: -4, sat: -20, temp: 14, fade: 18, sTone: [6, 4, -6], hTone: [12, 6, -6], vig: 18, grain: 14 } },
  { id: 'ricoh-hardmono', brand: 'Ricoh', name: 'Hard Monotone', desc: 'Strong punchy monotone with tight midtone separation.', swatch: 'linear-gradient(135deg,#0a0a0a,#404040,#f0f0f0)', p: { bw: true, bwFilter: [0.36, 0.52, 0.12], con: 30, sh: -14, grain: 14 } },
  { id: 'ricoh-softmono', brand: 'Ricoh', name: 'Soft Monotone', desc: 'Smooth airy greyscale with delicate highlight roll-off.', swatch: 'linear-gradient(135deg,#242424,#828282,#ebebeb)', p: { bw: true, bwFilter: [0.32, 0.56, 0.12], con: -2, fade: 14, hi: -10, grain: 6 } },

  // --- CANON ---
  { id: 'canon-std', brand: 'Canon', name: 'Canon Standard', desc: 'Crisp, vivid and universally pleasing DSLR/R color.', swatch: 'linear-gradient(135deg,#1f3a5f,#d9534f,#f7d794)', p: { con: 10, sat: 10, vib: 8, temp: 2 } },
  { id: 'canon-port', brand: 'Canon', name: 'Canon Portrait', desc: 'Legendary warm magenta-peach skin tone roll-off.', swatch: 'linear-gradient(135deg,#5a3d3c,#c48b7c,#f5e1d8)', p: { con: 2, sat: 4, temp: 6, tint: 6, hi: -8, sh: 6 } },
  { id: 'canon-land', brand: 'Canon', name: 'Canon Landscape', desc: 'Deep vivid blues and lush emerald greens.', swatch: 'linear-gradient(135deg,#0a369d,#2d6a4f,#95d5b2)', p: { con: 18, sat: 24, vib: 16, sTone: [-4, 4, 8] } },
  { id: 'canon-fine', brand: 'Canon', name: 'Canon Fine Detail', desc: 'Clean high-acutance balance with neutral color.', swatch: 'linear-gradient(135deg,#222629,#6b7280,#e5e7eb)', p: { con: 14, sat: 4, hi: -6, sh: -2 } },
  { id: 'canon-neutral', brand: 'Canon', name: 'Canon Neutral', desc: 'Flat, low-contrast profile ready for subtle grading.', swatch: 'linear-gradient(135deg,#333333,#888888,#d9d9d9)', p: { con: -10, sat: -10, fade: 6 } },
  { id: 'canon-faithful', brand: 'Canon', name: 'Canon Faithful', desc: 'Colorimetrically accurate daylight reproduction.', swatch: 'linear-gradient(135deg,#2d3142,#8d99ae,#edf2f4)', p: { con: 0, sat: -2, temp: 0 } },
  { id: 'canon-mono', brand: 'Canon', name: 'Canon Monochrome', desc: 'Classic clean digital black and white.', swatch: 'linear-gradient(135deg,#121212,#666,#eaeaea)', p: { bw: true, bwFilter: [0.33, 0.56, 0.11], con: 16, grain: 6 } },
  { id: 'canon-nost', brand: 'Canon', name: 'Canon Nostalgic', desc: 'Subtle faded golden warmth for timeless memories.', swatch: 'linear-gradient(135deg,#3b2f2f,#a37e58,#e6d3b3)', p: { con: 4, sat: -14, temp: 12, fade: 12, hTone: [10, 6, -4], grain: 8 } },

  // --- OLYMPUS / OM SYSTEM ---
  { id: 'oly-nat', brand: 'Olympus', name: 'OM Natural', desc: 'Balanced and crisp OM System everyday rendering.', swatch: 'linear-gradient(135deg,#283c46,#5e8b7e,#dfeeea)', p: { con: 6, sat: 4, temp: 2 } },
  { id: 'oly-viv', brand: 'Olympus', name: 'OM Vivid', desc: 'Punchy Olympus blues and vibrant contrast.', swatch: 'linear-gradient(135deg,#003049,#0077b6,#fcbf49)', p: { con: 18, sat: 22, vib: 14, sh: -6 } },
  { id: 'oly-muted', brand: 'Olympus', name: 'OM Muted', desc: 'Restrained saturation with calm shadow density.', swatch: 'linear-gradient(135deg,#303841,#6c757d,#cfd8dc)', p: { con: -6, sat: -18, fade: 8 } },
  { id: 'oly-port', brand: 'Olympus', name: 'OM Portrait', desc: 'Soft glow and warm flattering skin tones.', swatch: 'linear-gradient(135deg,#4f3b3a,#b5838d,#f4e4e1)', p: { con: 0, sat: 2, temp: 6, tint: 4, hi: -6, sh: 8 } },
  { id: 'oly-mono', brand: 'Olympus', name: 'OM Monotone', desc: 'Clean balanced black & white profile.', swatch: 'linear-gradient(135deg,#171717,#686868,#e5e5e5)', p: { bw: true, bwFilter: [0.33, 0.56, 0.11], con: 16 } },
  { id: 'oly-ienh', brand: 'Olympus', name: 'OM i-Enhance', desc: 'Lifted shadows and vibrant micro-pop.', swatch: 'linear-gradient(135deg,#1d3557,#457b9d,#f1faee)', p: { con: 12, sat: 16, sh: 10, hi: -8 } },
  { id: 'oly-pop', brand: 'Olympus', name: 'Pop Art', desc: 'Bold hyper-saturated art filter aesthetic.', swatch: 'linear-gradient(135deg,#d90429,#ffb703,#219ebc)', p: { con: 26, sat: 42, vib: 24, vig: 10 } },
  { id: 'oly-grainy', brand: 'Olympus', name: 'Grainy Film', desc: 'Heavy high-contrast classic black & white art filter.', swatch: 'linear-gradient(135deg,#050505,#3d3d3d,#f2f2f2)', p: { bw: true, bwFilter: [0.36, 0.52, 0.12], con: 44, grain: 36, vig: 24 } },
  { id: 'oly-dramatic', brand: 'Olympus', name: 'Dramatic Tone', desc: 'Hyper-local contrast with moody desaturated skies.', swatch: 'linear-gradient(135deg,#0e1116,#3c4856,#c6cdd4)', p: { con: 38, sat: -24, sh: 12, hi: -18, vig: 22, grain: 10 } },
  { id: 'oly-vintage', brand: 'Olympus', name: 'OM Vintage', desc: 'Sun-bleached amber fade with soft vignettes.', swatch: 'linear-gradient(135deg,#473322,#a8825b,#f0dec2)', p: { con: -6, sat: -22, temp: 16, fade: 20, hTone: [12, 8, -8], vig: 22, grain: 14 } },

  // --- ANALOG FILM STOCKS ---
  { id: 'film-portra400', brand: 'Film', name: 'Kodak Portra 400', desc: 'Creamy warm skin tones, gentle contrast & airy pastel highlights.', swatch: 'linear-gradient(135deg,#4a3b32,#c99a74,#f6e6d4)', p: { con: 2, sat: -4, temp: 10, tint: 4, fade: 10, hi: -10, sh: 8, sTone: [4, 2, -2], hTone: [12, 6, -4], grain: 10, vig: 8 } },
  { id: 'film-gold200', brand: 'Film', name: 'Kodak Gold 200', desc: 'Sunny nostalgic golden cast with punchy warm reds & yellows.', swatch: 'linear-gradient(135deg,#523118,#d48c29,#fae19d)', p: { con: 14, sat: 14, temp: 18, sTone: [6, 2, -6], hTone: [16, 10, -10], fade: 8, grain: 14, vig: 12 } },
  { id: 'film-ektar100', brand: 'Film', name: 'Kodak Ektar 100', desc: 'Ultra-vivid, fine-grain daylight film with rich saturated reds.', swatch: 'linear-gradient(135deg,#1d2d44,#b23a2c,#f4a261)', p: { con: 20, sat: 26, vib: 16, temp: 6, sTone: [-4, 2, 8], hTone: [8, 2, -4], grain: 6, vig: 10 } },
  { id: 'film-trix400', brand: 'Film', name: 'Kodak Tri-X 400', desc: 'The classic photojournalism B&W stock: gritty grain & bold blacks.', swatch: 'linear-gradient(135deg,#080808,#474747,#ededed)', p: { bw: true, bwFilter: [0.38, 0.50, 0.12], con: 32, sh: -14, fade: 4, grain: 26, vig: 18 } },
  { id: 'film-cinestill800t', brand: 'Film', name: 'CineStill 800T', desc: 'Tungsten-balanced cinema stock with teal shadows & red halation.', swatch: 'linear-gradient(135deg,#0b2e3c,#2b7a8a,#ff4d4d)', p: { con: 16, sat: 8, temp: -14, sTone: [-12, 6, 14], hTone: [12, 0, -4], halation: 0.65, fade: 6, grain: 18, vig: 16 } },
  { id: 'film-hp5', brand: 'Film', name: 'Ilford HP5 Plus 400', desc: 'Wide-latitude classic British B&W with smooth midtone grit.', swatch: 'linear-gradient(135deg,#1a1a1a,#6e6e6e,#e8e8e8)', p: { bw: true, bwFilter: [0.34, 0.54, 0.12], con: 14, fade: 10, sh: 6, grain: 22, vig: 12 } },
  { id: 'film-superia400', brand: 'Film', name: 'Fujifilm Superia 400', desc: 'Crisp emerald shadows with lively magenta-warm highlights.', swatch: 'linear-gradient(135deg,#143a32,#3d7a64,#e6c8b8)', p: { con: 16, sat: 6, temp: 2, tint: 6, sTone: [-8, 10, 6], hTone: [10, 4, -2], fade: 8, grain: 16, vig: 12 } },
  { id: 'film-pro400h', brand: 'Film', name: 'Fujifilm Pro 400H', desc: 'Cool-mint airy overexposed pastel aesthetic beloved for portraits.', swatch: 'linear-gradient(135deg,#2b4141,#79a3a3,#eef3f2)', p: { con: -4, sat: -6, temp: -4, tint: -2, fade: 12, hi: -10, sh: 10, sTone: [-6, 6, 8], hTone: [6, 4, 2], grain: 10 } },
];

// =========================================================================
// 2. IMAGE PROCESSING HELPERS & RAW PREVIEW EXTRACTOR
// =========================================================================

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function generateSampleCanvas(type: SampleType): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 853;
  const ctx = c.getContext('2d')!;
  const w = c.width;
  const h = c.height;

  if (type === 'street') {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    sky.addColorStop(0, '#1e324a');
    sky.addColorStop(0.45, '#59748c');
    sky.addColorStop(0.78, '#d98a5f');
    sky.addColorStop(1, '#f4c68e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const sun = ctx.createRadialGradient(w * 0.68, h * 0.44, 10, w * 0.68, h * 0.44, 340);
    sun.addColorStop(0, 'rgba(255,244,214,0.95)');
    sun.addColorStop(0.25, 'rgba(255,196,120,0.55)');
    sun.addColorStop(1, 'rgba(255,160,90,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#2d3138';
    ctx.fillRect(0, h * 0.56, 210, h * 0.3);
    ctx.fillRect(190, h * 0.48, 160, h * 0.38);
    ctx.fillRect(360, h * 0.60, 220, h * 0.26);
    ctx.fillRect(780, h * 0.46, 170, h * 0.40);
    ctx.fillRect(940, h * 0.54, 190, h * 0.32);
    ctx.fillRect(1110, h * 0.42, 180, h * 0.44);

    const bLeft = ctx.createLinearGradient(0, 0, 280, 0);
    bLeft.addColorStop(0, '#181414');
    bLeft.addColorStop(0.85, '#3b2c25');
    bLeft.addColorStop(1, '#c97b4b');
    ctx.fillStyle = bLeft;
    ctx.fillRect(0, h * 0.14, 240, h * 0.86);

    const ground = ctx.createLinearGradient(0, h * 0.72, 0, h);
    ground.addColorStop(0, '#2a2220');
    ground.addColorStop(0.4, '#1b191a');
    ground.addColorStop(1, '#0e0d0e');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    const refl = ctx.createRadialGradient(w * 0.68, h * 0.76, 15, w * 0.68, h * 0.86, 300);
    refl.addColorStop(0, 'rgba(246,184,112,0.48)');
    refl.addColorStop(1, 'rgba(246,184,112,0)');
    ctx.fillStyle = refl;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    const redDot = ctx.createRadialGradient(540, h * 0.71, 2, 540, h * 0.71, 55);
    redDot.addColorStop(0, 'rgba(235,55,45,0.95)');
    redDot.addColorStop(0.4, 'rgba(214,40,40,0.35)');
    redDot.addColorStop(1, 'rgba(214,40,40,0)');
    ctx.fillStyle = redDot;
    ctx.fillRect(460, h * 0.62, 160, 160);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.roundRect(490, h * 0.66, 110, 58, 12);
    ctx.fill();
    ctx.fillStyle = '#ff4b4b';
    ctx.fillRect(505, h * 0.695, 18, 9);
    ctx.fillRect(567, h * 0.695, 18, 9);

    ctx.fillStyle = '#111012';
    ctx.beginPath();
    ctx.arc(730, h * 0.65, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(712, h * 0.675, 36, 98, 10);
    ctx.fill();
    ctx.fillRect(716, h * 0.76, 11, 66);
    ctx.fillRect(733, h * 0.76, 11, 66);

    ctx.fillStyle = 'rgba(255,212,138,0.65)';
    for (let y = 0.22; y < 0.70; y += 0.11) {
      for (let x = 36; x < 200; x += 54) {
        if ((x + Math.round(y * 100)) % 3 !== 0) {
          ctx.fillRect(x, h * y, 26, 40);
        }
      }
    }
  } else if (type === 'neon') {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#071019');
    bg.addColorStop(0.55, '#0f2330');
    bg.addColorStop(1, '#080c12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const glowA = ctx.createRadialGradient(340, 320, 15, 340, 320, 320);
    glowA.addColorStop(0, 'rgba(0,224,200,0.65)');
    glowA.addColorStop(1, 'rgba(0,224,200,0)');
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, w, h);

    const glowB = ctx.createRadialGradient(890, 290, 15, 890, 290, 320);
    glowB.addColorStop(0, 'rgba(255,60,80,0.85)');
    glowB.addColorStop(1, 'rgba(255,60,80,0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0c121a';
    ctx.fillRect(60, 80, 260, 560);
    ctx.fillRect(920, 60, 300, 580);
    ctx.fillRect(420, 180, 380, 440);

    ctx.fillStyle = '#e8ffff';
    ctx.fillRect(280, 170, 24, 240);
    ctx.fillStyle = '#ffecec';
    ctx.fillRect(880, 140, 28, 220);
    ctx.fillStyle = '#ffe59c';
    ctx.fillRect(540, 240, 140, 28);

    const street = ctx.createLinearGradient(0, 600, 0, h);
    street.addColorStop(0, '#0c161e');
    street.addColorStop(1, '#040608');
    ctx.fillStyle = street;
    ctx.fillRect(0, 600, w, h - 600);

    const refCyan = ctx.createRadialGradient(292, 680, 8, 292, 740, 190);
    refCyan.addColorStop(0, 'rgba(0,224,200,0.45)');
    refCyan.addColorStop(1, 'rgba(0,224,200,0)');
    ctx.fillStyle = refCyan;
    ctx.fillRect(0, 600, w, 260);

    const refRed = ctx.createRadialGradient(894, 680, 8, 894, 740, 190);
    refRed.addColorStop(0, 'rgba(255,60,80,0.55)');
    refRed.addColorStop(1, 'rgba(255,60,80,0)');
    ctx.fillStyle = refRed;
    ctx.fillRect(0, 600, w, 260);

    ctx.strokeStyle = 'rgba(220,235,255,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 120; i++) {
      const rx = (i * 97) % w;
      const ry = (i * 53) % h;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 36);
      ctx.stroke();
    }
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    sky.addColorStop(0, '#4a7fa3');
    sky.addColorStop(0.65, '#89b4cc');
    sky.addColorStop(1, '#dce8e6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.56);

    const sea = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.78);
    sea.addColorStop(0, '#2a6f82');
    sea.addColorStop(1, '#6ba4a8');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.56, w, h * 0.22);

    const sand = ctx.createLinearGradient(0, h * 0.78, 0, h);
    sand.addColorStop(0, '#e3ceb0');
    sand.addColorStop(1, '#c9ab85');
    ctx.fillStyle = sand;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);

    const wall = ctx.createLinearGradient(820, 260, 1280, 680);
    wall.addColorStop(0, '#f7f2e8');
    wall.addColorStop(1, '#d8cfc0');
    ctx.fillStyle = wall;
    ctx.fillRect(880, 280, 400, 460);

    ctx.fillStyle = '#c85a3a';
    ctx.beginPath();
    ctx.arc(380, 560, 135, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#4a3525';
    ctx.fillRect(376, 560, 8, 175);

    const cloud = ctx.createRadialGradient(280, 170, 20, 280, 170, 260);
    cloud.addColorStop(0, 'rgba(255,250,240,0.85)');
    cloud.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.fillStyle = cloud;
    ctx.fillRect(0, 0, w, 400);
  }

  return c;
}

function parseFujifilmRafPreview(arrayBuffer: ArrayBuffer): Blob | null {
  if (arrayBuffer.byteLength < 96) return null;
  const bytes = new Uint8Array(arrayBuffer);
  const magic = 'FUJIFILMCCD-RAW ';
  for (let i = 0; i < magic.length; i++) {
    if (bytes[i] !== magic.charCodeAt(i)) return null;
  }
  const view = new DataView(arrayBuffer);
  const jpegOffset = view.getUint32(0x54, false);
  const jpegLength = view.getUint32(0x58, false);
  if (jpegOffset > 0 && jpegLength > 10000 && jpegOffset + jpegLength <= arrayBuffer.byteLength) {
    return new Blob([bytes.subarray(jpegOffset, jpegOffset + jpegLength)], { type: 'image/jpeg' });
  }
  return null;
}

function collectJpegCandidatesFromRaw(arrayBuffer: ArrayBuffer): Blob[] {
  const bytes = new Uint8Array(arrayBuffer);
  const len = bytes.length;
  const validMarkers = new Set([0xE0, 0xE1, 0xE2, 0xDB, 0xC0, 0xC4]);
  const candidates: { start: number; end: number; size: number }[] = [];

  let i = 0;
  while (i < len - 4) {
    if (bytes[i] === 0xFF && bytes[i + 1] === 0xD8 && bytes[i + 2] === 0xFF && validMarkers.has(bytes[i + 3])) {
      const start = i;
      let end = -1;
      for (let j = start + 4; j < len - 1; j++) {
        if (bytes[j] === 0xFF && bytes[j + 1] === 0xD9) {
          end = j + 2;
          if (end - start >= 20000) break;
        }
      }
      if (end === -1) {
        end = len;
        for (let j = start + 4; j < len - 3; j++) {
          if (bytes[j] === 0xFF && bytes[j + 1] === 0xD8 && bytes[j + 2] === 0xFF && validMarkers.has(bytes[j + 3])) {
            end = j;
            break;
          }
        }
      }
      if (end - start >= 15000) {
        candidates.push({ start, end, size: end - start });
      }
      i = start + 4;
    } else {
      i++;
    }
  }
  candidates.sort((a, b) => b.size - a.size);
  return candidates.map((c) => new Blob([bytes.subarray(c.start, c.end)], { type: 'image/jpeg' }));
}

async function decodeBlobWithOrientation(blob: Blob): Promise<{ source: HTMLCanvasElement | HTMLImageElement; width: number; height: number }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
      if (bitmap && bitmap.width > 0 && bitmap.height > 0) {
        const c = document.createElement('canvas');
        c.width = bitmap.width;
        c.height = bitmap.height;
        c.getContext('2d')!.drawImage(bitmap, 0, 0);
        bitmap.close();
        return { source: c, width: c.width, height: c.height };
      }
    } catch {
      // Fallback to HTMLImageElement
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ source: img, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Decode failed'));
    };
    img.src = url;
  });
}

function applyFilmSimulation(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  presetParams: PresetParams,
  adjust: Adjustments
): void {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  targetCanvas.width = w;
  targetCanvas.height = h;

  const srcCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  const tgtCtx = targetCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx || !tgtCtx) return;

  const srcData = srcCtx.getImageData(0, 0, w, h);
  const outData = tgtCtx.createImageData(w, h);
  const s = srcData.data;
  const d = outData.data;

  const intensity = (adjust.intensity ?? 100) / 100;
  const expFactor = Math.pow(2, ((presetParams.exp || 0) + adjust.exposure) / 45);
  const contrastVal = (presetParams.con || 0) + adjust.contrast;
  const cFactor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));
  const satVal = 1 + (presetParams.sat || 0) / 100;
  const vibVal = (presetParams.vib || 0) / 100;
  const tempVal = ((presetParams.temp || 0) + adjust.warmth) * 0.65;
  const tintVal = (presetParams.tint || 0) * 0.55;
  const fadeVal = Math.min(85, ((presetParams.fade || 0) + adjust.fade) * 0.9);
  const hiShift = (presetParams.hi || 0) * 0.55;
  const shShift = (presetParams.sh || 0) * 0.6;

  const sTone = presetParams.sTone || [0, 0, 0];
  const mTone = presetParams.mTone || [0, 0, 0];
  const hTone = presetParams.hTone || [0, 0, 0];
  const isBW = Boolean(presetParams.bw);
  const bwF = presetParams.bwFilter || [0.33, 0.56, 0.11];

  const grainAmt = ((presetParams.grain || 0) + adjust.grain) * 0.65;
  const vigAmt = ((presetParams.vignette ?? 0) + (presetParams.vig || 0) + adjust.vignette) / 100;
  const halAmt = presetParams.halation || 0;

  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxDistSq = cx * cx + cy * cy;

  for (let i = 0; i < s.length; i += 4) {
    const or = s[i];
    const og = s[i + 1];
    const ob = s[i + 2];

    let r = or * expFactor + tempVal + tintVal * 0.4;
    let g = og * expFactor - tintVal * 0.5;
    let b = ob * expFactor - tempVal + tintVal * 0.4;

    if (isBW) {
      const lum = r * bwF[0] + g * bwF[1] + b * bwF[2];
      r = g = b = lum;
    } else {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const curSat = (maxC - minC) / 255;
      const satMix = satVal + vibVal * (1 - curSat);
      r = lum + (r - lum) * satMix;
      g = lum + (g - lum) * satMix;
      b = lum + (b - lum) * satMix;
    }

    r = cFactor * (r - 128) + 128;
    g = cFactor * (g - 128) + 128;
    b = cFactor * (b - 128) + 128;

    const normL = Math.max(0, Math.min(1, (0.299 * r + 0.587 * g + 0.114 * b) / 255));
    const shW = Math.pow(1 - normL, 2);
    const hiW = Math.pow(normL, 2);
    const midW = 1 - Math.abs(normL - 0.5) * 2;

    const toneDelta = shShift * shW + hiShift * hiW;
    r += toneDelta + sTone[0] * shW + mTone[0] * midW + hTone[0] * hiW;
    g += toneDelta + sTone[1] * shW + mTone[1] * midW + hTone[1] * hiW;
    b += toneDelta + sTone[2] * shW + mTone[2] * midW + hTone[2] * hiW;

    if (fadeVal > 0) {
      const scale = (255 - fadeVal) / 255;
      r = fadeVal + r * scale;
      g = fadeVal + g * scale;
      b = fadeVal + b * scale;
    }

    if (halAmt > 0 && normL > 0.72) {
      const bleed = Math.pow((normL - 0.72) / 0.28, 1.5) * halAmt * 55;
      r += bleed;
      g += bleed * 0.18;
    }

    if (vigAmt > 0) {
      const px = (i >> 2) % w;
      const py = ((i >> 2) / w) | 0;
      const dx = px - cx;
      const dy = py - cy;
      const dist = (dx * dx + dy * dy) / maxDistSq;
      const vigFactor = Math.max(0.25, 1 - dist * vigAmt * 0.85);
      r *= vigFactor;
      g *= vigFactor;
      b *= vigFactor;
    }

    if (grainAmt > 0) {
      const gMask = 0.35 + midW * 0.65;
      const noise = (Math.random() - 0.5) * grainAmt * 2 * gMask;
      r += noise;
      g += noise;
      b += noise;
    }

    r = or + (r - or) * intensity;
    g = og + (g - og) * intensity;
    b = ob + (b - ob) * intensity;

    d[i] = clamp255(r);
    d[i + 1] = clamp255(g);
    d[i + 2] = clamp255(b);
    d[i + 3] = s[i + 3];
  }

  tgtCtx.putImageData(outData, 0, 0);
}

// =========================================================================
// 3. MAIN REACT COMPONENT
// =========================================================================

export function App() {
  const [sampleType, setSampleType] = useState<SampleType>('street');
  const [sourceInfo, setSourceInfo] = useState<{ name: string; width: number; height: number; isRaw: boolean }>({
    name: 'Sample: Golden Hour',
    width: 1280,
    height: 853,
    isRaw: false,
  });

  const [activeBrand, setActiveBrand] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePresetId, setActivePresetId] = useState<string>('leica-std');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [splitPos, setSplitPos] = useState<number>(0.5);
  const [compareHold, setCompareHold] = useState<boolean>(false);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);

  const [adjust, setAdjust] = useState<Adjustments>(DEFAULT_ADJUSTMENTS);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/jpeg');
  const [exportQuality, setExportQuality] = useState<number>(95);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('chromalab_favs') || '["leica-m9","fuji-cc","film-cinestill800t","film-portra400"]');
    } catch {
      return ['leica-m9', 'fuji-cc', 'film-cinestill800t', 'film-portra400'];
    }
  });

  const [customPresets, setCustomPresets] = useState<Preset[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('chromalab_custom') || '[]');
    } catch {
      return [];
    }
  });

  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [renderTick, setRenderTick] = useState<number>(0);

  const sourceImageRef = useRef<HTMLCanvasElement | HTMLImageElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gradedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalOverlayRef = useRef<HTMLCanvasElement | null>(null);
  const sideOriginalRef = useRef<HTMLCanvasElement | null>(null);
  const sideGradedRef = useRef<HTMLCanvasElement | null>(null);
  const singleStageRef = useRef<HTMLDivElement | null>(null);
  const draggingSplitRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);

  const allPresets = useMemo(() => [...DEFAULT_PRESETS, ...customPresets], [customPresets]);
  const activePreset = useMemo(
    () => allPresets.find((p) => p.id === activePresetId) || DEFAULT_PRESETS[0],
    [allPresets, activePresetId]
  );

  const filteredPresets = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allPresets.filter((p) => {
      if (activeBrand === 'Favorites' && !favorites.includes(p.id)) return false;
      if (activeBrand !== 'All' && activeBrand !== 'Favorites' && p.brand !== activeBrand) return false;
      if (q && !(p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }, [allPresets, activeBrand, favorites, searchQuery]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const buildPreviewProxy = useCallback((source: HTMLCanvasElement | HTMLImageElement) => {
    const maxDim = 1400;
    const srcW = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
    const srcH = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d', { willReadFrequently: true })!.drawImage(source, 0, 0, w, h);
    previewCanvasRef.current = c;
    setRenderTick((t) => t + 1);
  }, []);

  // Initialize sample scene
  useEffect(() => {
    const sampleCanvas = generateSampleCanvas(sampleType);
    sourceImageRef.current = sampleCanvas;
    const labelMap: Record<SampleType, string> = {
      street: 'Sample: Golden Hour',
      neon: 'Sample: Rainy Night',
      coast: 'Sample: Coastal',
    };
    setSourceInfo({ name: labelMap[sampleType], width: sampleCanvas.width, height: sampleCanvas.height, isRaw: false });
    buildPreviewProxy(sampleCanvas);
  }, [sampleType, buildPreviewProxy]);

  // Run grading pipeline
  useEffect(() => {
    const preview = previewCanvasRef.current;
    const graded = gradedCanvasRef.current;
    const origOv = originalOverlayRef.current;
    if (!preview || !graded || !origOv) return;

    const raf = requestAnimationFrame(() => {
      applyFilmSimulation(preview, graded, activePreset.p, adjust);

      origOv.width = preview.width;
      origOv.height = preview.height;
      origOv.getContext('2d')?.drawImage(preview, 0, 0);

      if (viewMode === 'side' && sideOriginalRef.current && sideGradedRef.current) {
        sideOriginalRef.current.width = preview.width;
        sideOriginalRef.current.height = preview.height;
        sideOriginalRef.current.getContext('2d')?.drawImage(preview, 0, 0);
        sideGradedRef.current.width = graded.width;
        sideGradedRef.current.height = graded.height;
        sideGradedRef.current.getContext('2d')?.drawImage(graded, 0, 0);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [activePreset, adjust, viewMode, renderTick]);

  // File loader (JPG/PNG/WebP/RAW)
  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      const isRaw = ['dng', 'raf', 'cr2', 'cr3', 'nef', 'arw', 'orf', 'rw2'].includes(ext);
      try {
        let decoded: { source: HTMLCanvasElement | HTMLImageElement; width: number; height: number } | null = null;
        if (isRaw) {
          showToast(`Анализ ${ext.toUpperCase()} файла...`);
          const buf = await file.arrayBuffer();
          if (ext === 'raf') {
            const rafBlob = parseFujifilmRafPreview(buf);
            if (rafBlob) {
              try {
                decoded = await decodeBlobWithOrientation(rafBlob);
              } catch {
                decoded = null;
              }
            }
          }
          if (!decoded) {
            const candidates = collectJpegCandidatesFromRaw(buf);
            for (const candidateBlob of candidates) {
              try {
                const res = await decodeBlobWithOrientation(candidateBlob);
                if (res.width >= 300 || candidates.length === 1) {
                  decoded = res;
                  break;
                }
                if (!decoded) decoded = res;
              } catch {
                continue;
              }
            }
          }
          if (!decoded) {
            showToast(`Не удалось извлечь превью из ${ext.toUpperCase()}.`);
            return;
          }
        } else {
          decoded = await decodeBlobWithOrientation(file);
        }

        sourceImageRef.current = decoded.source;
        setSourceInfo({
          name: file.name.replace(/\.[^/.]+$/, ''),
          width: decoded.width,
          height: decoded.height,
          isRaw,
        });
        buildPreviewProxy(decoded.source);
        showToast(
          isRaw
            ? `Загружено ${ext.toUpperCase()} превью: ${decoded.width}×${decoded.height}`
            : `Загружено: ${file.name} (${decoded.width}×${decoded.height})`
        );
      } catch {
        showToast('Ошибка чтения файла. Проверьте формат изображения.');
      }
    },
    [buildPreviewProxy, showToast]
  );

  // Favorites toggle
  const toggleFavorite = useCallback(() => {
    setFavorites((prev) => {
      const exists = prev.includes(activePresetId);
      const next = exists ? prev.filter((id) => id !== activePresetId) : [...prev, activePresetId];
      localStorage.setItem('chromalab_favs', JSON.stringify(next));
      showToast(exists ? 'Removed from Favorites' : 'Added to Favorites');
      return next;
    });
  }, [activePresetId, showToast]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((document.activeElement?.tagName || '').toUpperCase())) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setCompareHold(true);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFavorite();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = allPresets.findIndex((p) => p.id === activePresetId);
        const nextIdx = e.key === 'ArrowDown' ? (idx + 1) % allPresets.length : (idx - 1 + allPresets.length) % allPresets.length;
        setActivePresetId(allPresets[nextIdx].id);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setCompareHold(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [allPresets, activePresetId, toggleFavorite]);

  // Split divider drag handlers
  useEffect(() => {
    const updateFromClientX = (clientX: number) => {
      const el = singleStageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      setSplitPos(x / rect.width);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (draggingSplitRef.current && viewMode === 'split') updateFromClientX(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (draggingSplitRef.current && viewMode === 'split' && e.touches[0]) {
        updateFromClientX(e.touches[0].clientX);
      }
    };
    const onEnd = () => {
      draggingSplitRef.current = false;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onEnd);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, [viewMode]);

  // Save custom preset
  const handleSaveCustom = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    const merged: PresetParams = {
      ...activePreset.p,
      exp: (activePreset.p.exp || 0) + adjust.exposure,
      con: (activePreset.p.con || 0) + adjust.contrast,
      temp: (activePreset.p.temp || 0) + adjust.warmth,
      fade: (activePreset.p.fade || 0) + adjust.fade,
      grain: (activePreset.p.grain || 0) + adjust.grain,
      vig: (activePreset.p.vig || 0) + adjust.vignette,
    };
    const newPreset: Preset = {
      id: `custom-${Date.now()}`,
      brand: 'Custom',
      name: trimmed,
      desc: `Based on ${activePreset.name}`,
      swatch: activePreset.swatch,
      p: merged,
    };
    const next = [...customPresets, newPreset];
    setCustomPresets(next);
    localStorage.setItem('chromalab_custom', JSON.stringify(next));
    setActivePresetId(newPreset.id);
    setShowCustomModal(false);
    showToast(`Saved "${trimmed}"`);
  };

  // Copy JSON settings
  const handleCopySettings = async () => {
    const payload = JSON.stringify({ preset: activePreset.name, adjust }, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = payload;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('Settings copied to clipboard');
  };

  // Export full resolution
  const handleExport = () => {
    const src = sourceImageRef.current;
    if (!src) return;
    showToast('Rendering full resolution...');
    window.setTimeout(() => {
      const fullSrc = document.createElement('canvas');
      fullSrc.width = src instanceof HTMLImageElement ? src.naturalWidth : src.width;
      fullSrc.height = src instanceof HTMLImageElement ? src.naturalHeight : src.height;
      fullSrc.getContext('2d')!.drawImage(src, 0, 0);

      const fullOut = document.createElement('canvas');
      applyFilmSimulation(fullSrc, fullOut, activePreset.p, adjust);

      const extMap: Record<ExportFormat, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
      const ext = extMap[exportFormat];
      const a = document.createElement('a');
      a.href = fullOut.toDataURL(exportFormat, exportQuality / 100);
      a.download = `${sourceInfo.name}_${activePreset.id}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast(`Exported ${fullOut.width}×${fullOut.height} ${ext.toUpperCase()}`);
    }, 30);
  };

  const isFav = favorites.includes(activePreset.id);
  const splitPct = Math.round(splitPos * 1000) / 10;

  return (
    <div className="min-h-screen flex flex-col bg-[#0c0c0c] text-[#e5e5e5] selection:bg-[#d62828] selection:text-white font-sans">
      <style>{`
        .chroma-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 3px;
          background: #2b2b2b;
          border-radius: 99px;
          outline: none;
          cursor: pointer;
        }
        .chroma-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #f0f0f0;
          border: 2px solid #0c0c0c;
          box-shadow: 0 0 0 1px #444;
          transition: transform 0.12s ease, background 0.12s ease;
        }
        .chroma-range::-webkit-slider-thumb:hover { transform: scale(1.2); background: #fff; }
        .chroma-range.accent::-webkit-slider-thumb { background: #d62828; box-shadow: 0 0 0 1px #d62828; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .canvas-stage {
          background-image:
            linear-gradient(45deg, #121212 25%, transparent 25%),
            linear-gradient(-45deg, #121212 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #121212 75%),
            linear-gradient(-45deg, transparent 75%, #121212 75%);
          background-size: 20px 20px;
          background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
        }
      `}</style>

      {/* TOP HEADER BAR */}
      <header className="h-12 px-4 border-b border-[#262626] bg-[#141414]/95 backdrop-blur-md flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d62828] inline-block shadow-[0_0_8px_rgba(214,40,40,0.65)]" />
            <span className="font-semibold tracking-[0.18em] text-xs sm:text-sm text-white">CHROMA LAB</span>
          </div>
          <span className="hidden md:inline-block h-3.5 w-px bg-[#262626]" />
          <span className="hidden md:inline-flex items-center gap-2 text-[11px] font-mono text-[#888888]">
            {sourceInfo.name} • {sourceInfo.width}×{sourceInfo.height}
          </span>
          {sourceInfo.isRaw && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/30">
              RAW Preview Extracted
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 bg-[#0c0c0c] border border-[#262626] rounded-lg p-0.5">
            {([
              ['street', 'Golden'],
              ['neon', 'Night'],
              ['coast', 'Coast'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSampleType(key)}
                className={`px-2 py-1 text-[10px] rounded-md transition cursor-pointer ${
                  sampleType === key ? 'bg-[#1c1c1c] text-white' : 'text-[#888888] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c1c1c] hover:bg-[#252525] border border-[#262626] text-xs font-medium text-white transition">
            <svg className="w-3.5 h-3.5 text-[#888888]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L8 8m4-4l4 4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
            </svg>
            <span>Open Photo / RAW</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.dng,.raf,.cr2,.cr3,.nef,.arw,.orf,.rw2"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
        </div>
      </header>

      {/* MAIN STUDIO WORKSPACE */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-3rem)]">
        {/* LEFT SIDEBAR: PRESET LIBRARY */}
        <aside className="w-full lg:w-72 xl:w-80 border-b lg:border-b-0 lg:border-r border-[#262626] bg-[#141414] flex flex-col max-h-[38vh] lg:max-h-[calc(100vh-3rem)] lg:sticky lg:top-12">
          <div className="p-3 border-b border-[#262626] space-y-2.5">
            <div className="relative">
              <svg className="w-3.5 h-3.5 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 65+ film profiles..."
                className="w-full bg-[#0c0c0c] border border-[#262626] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-[#888888]/70 focus:outline-none focus:border-[#d62828]/80 focus:ring-1 focus:ring-[#d62828]/30 transition"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
              {BRANDS.map((brand) => (
                <button
                  key={brand}
                  onClick={() => setActiveBrand(brand)}
                  className={`shrink-0 px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                    activeBrand === brand ? 'bg-white text-black' : 'text-[#888888] hover:text-white'
                  }`}
                >
                  {brand === 'Favorites' ? '★' : brand}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
            {filteredPresets.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#888888]">No matching profiles found.</div>
            ) : (
              filteredPresets.map((preset) => {
                const active = preset.id === activePresetId;
                const fav = favorites.includes(preset.id);
                return (
                  <button
                    key={preset.id}
                    onClick={() => setActivePresetId(preset.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-3 border transition hover:translate-x-0.5 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#1c1c1c] to-[#0c0c0c] border-[#d62828]/60 shadow-[inset_0_0_0_1px_rgba(214,40,40,0.22),0_4px_14px_rgba(0,0,0,0.35)]'
                        : 'bg-transparent border-transparent hover:bg-[#0c0c0c]/80 hover:border-[#262626]'
                    }`}
                  >
                    <span
                      className={`relative w-9 h-9 rounded-lg shrink-0 overflow-hidden border shadow-inner ${
                        active ? 'border-[#d62828]/70 ring-1 ring-[#d62828]/30' : 'border-white/15'
                      }`}
                      style={{ background: preset.swatch }}
                    >
                      <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/10" />
                      {preset.p.bw && (
                        <span className="absolute bottom-0.5 right-0.5 text-[7px] font-mono font-bold px-1 rounded bg-black/70 text-white/90">
                          B&amp;W
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {active && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#d62828] shrink-0 shadow-[0_0_6px_rgba(214,40,40,0.8)]" />
                        )}
                        <span className={`text-xs font-medium truncate ${active ? 'text-white' : 'text-[#e5e5e5]'}`}>
                          {preset.name}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#888888] truncate">{preset.brand}</div>
                    </div>
                    {fav && <span className="text-amber-400 text-[11px] shrink-0">★</span>}
                  </button>
                );
              })
            )}
          </div>

          <div className="px-3 py-2 border-t border-[#262626] flex items-center justify-between text-[10px] font-mono text-[#888888]">
            <span>{filteredPresets.length} profile{filteredPresets.length === 1 ? '' : 's'}</span>
            <span>↑/↓ Cycle • F Fav</span>
          </div>
        </aside>

        {/* CENTER VIEWPORT */}
        <section className="flex-1 flex flex-col bg-[#0c0c0c] relative min-h-[45vh]">
          <div className="h-10 px-4 border-b border-[#262626]/80 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1 bg-[#141414] border border-[#262626] rounded-lg p-0.5">
              {([
                ['split', 'Split'],
                ['side', 'Side-by-Side'],
                ['full', 'Graded'],
              ] as const).map(([mode, label]) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                    viewMode === mode ? 'bg-[#1c1c1c] text-white' : 'text-[#888888] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline font-mono text-[11px] text-[#888888]">{activePreset.name}</span>
              <button
                onMouseDown={() => setCompareHold(true)}
                onMouseUp={() => setCompareHold(false)}
                onMouseLeave={() => setCompareHold(false)}
                onTouchStart={() => setCompareHold(true)}
                onTouchEnd={() => setCompareHold(false)}
                className="px-2.5 py-1 rounded-lg bg-[#141414] hover:bg-[#1c1c1c] border border-[#262626] text-[#888888] hover:text-white text-[11px] select-none transition cursor-pointer"
              >
                Hold Original <span className="hidden md:inline text-[#555]">(Space)</span>
              </button>
            </div>
          </div>

          <div
            onDragEnter={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFile(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className="flex-1 relative flex items-center justify-center p-4 sm:p-6 overflow-hidden canvas-stage"
          >
            {isDraggingFile && (
              <div className="absolute inset-3 rounded-2xl border-2 border-dashed border-[#d62828] bg-black/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-2 pointer-events-none">
                <svg className="w-10 h-10 text-[#d62828]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L8 8m4-4l4 4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                </svg>
                <p className="text-sm font-medium text-white">Drop JPG, PNG, WebP or Camera RAW (.DNG, .RAF, .CR2, .CR3, .NEF, .ARW)</p>
              </div>
            )}

            {/* Split / Full Stage */}
            <div
              ref={singleStageRef}
              className={`relative max-w-full max-h-[68vh] lg:max-h-[calc(100vh-8rem)] items-center justify-center shadow-2xl rounded-lg overflow-hidden border border-[#262626]/60 bg-black ${
                viewMode === 'side' ? 'hidden' : 'flex'
              }`}
            >
              <canvas ref={gradedCanvasRef} className="block max-w-full max-h-[68vh] lg:max-h-[calc(100vh-8rem)] w-auto h-auto" />
              <canvas
                ref={originalOverlayRef}
                className="block max-w-full max-h-[68vh] lg:max-h-[calc(100vh-8rem)] w-auto h-auto absolute inset-0 pointer-events-none"
                style={{
                  clipPath: compareHold
                    ? 'inset(0 0% 0 0)'
                    : viewMode === 'split'
                    ? `inset(0 ${100 - splitPct}% 0 0)`
                    : 'inset(0 100% 0 0)',
                }}
              />

              {!compareHold && viewMode === 'split' && (
                <div
                  className="absolute top-0 bottom-0 w-px bg-white/85 shadow-[0_0_8px_rgba(0,0,0,0.8)] z-20"
                  style={{ left: `${splitPct}%` }}
                  onMouseDown={() => {
                    draggingSplitRef.current = true;
                  }}
                  onTouchStart={() => {
                    draggingSplitRef.current = true;
                  }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#141414]/90 border border-white/80 shadow-lg flex items-center justify-center cursor-ew-resize transition hover:scale-110 hover:bg-[#d62828]/90">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
                    </svg>
                  </div>
                </div>
              )}

              {(compareHold || viewMode === 'split') && (
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm text-[10px] font-mono text-white/80 pointer-events-none">
                  BEFORE
                </span>
              )}
              {!compareHold && viewMode === 'split' && (
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm text-[10px] font-mono text-white/80 pointer-events-none">
                  AFTER
                </span>
              )}
            </div>

            {/* Side-by-Side Stage */}
            <div className={`w-full max-w-6xl grid-cols-1 md:grid-cols-2 gap-4 items-center ${viewMode === 'side' ? 'grid' : 'hidden'}`}>
              <div className="relative rounded-lg overflow-hidden border border-[#262626] bg-black">
                <canvas ref={sideOriginalRef} className="w-full h-auto block max-h-[60vh] object-contain mx-auto" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/65 text-[10px] font-mono text-white/80">ORIGINAL</span>
              </div>
              <div className="relative rounded-lg overflow-hidden border border-[#262626] bg-black">
                <canvas ref={sideGradedRef} className="w-full h-auto block max-h-[60vh] object-contain mx-auto" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/65 text-[10px] font-mono text-white/80">GRADED</span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT INSPECTOR PANEL */}
        <aside className="w-full lg:w-72 xl:w-80 border-t lg:border-t-0 lg:border-l border-[#262626] bg-[#141414] flex flex-col lg:max-h-[calc(100vh-3rem)] lg:sticky lg:top-12">
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            <div className="p-3 rounded-xl bg-[#0c0c0c] border border-[#262626] flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#d62828]">{activePreset.brand}</div>
                <h2 className="text-sm font-semibold text-white mt-0.5">{activePreset.name}</h2>
                <p className="text-[11px] text-[#888888] mt-1 leading-relaxed">{activePreset.desc}</p>
              </div>
              <button
                onClick={toggleFavorite}
                title="Favorite (F)"
                className="p-1.5 rounded-lg hover:bg-[#1c1c1c] text-[#888888] hover:text-amber-400 transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill={isFav ? '#f59e0b' : 'none'} stroke={isFav ? '#f59e0b' : 'currentColor'} strokeWidth="1.8" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-white">Profile Intensity</span>
                <span className="font-mono text-[11px] text-[#d62828]">{adjust.intensity}%</span>
              </div>
              <input
                className="chroma-range accent"
                type="range"
                min={0}
                max={100}
                value={adjust.intensity}
                onChange={(e) => setAdjust((prev) => ({ ...prev, intensity: Number(e.target.value) }))}
              />
            </div>

            <hr className="border-[#262626]" />

            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#888888]">Fine-Tune</span>
                <button
                  onClick={() => {
                    setAdjust(DEFAULT_ADJUSTMENTS);
                    showToast('Adjustments reset');
                  }}
                  className="text-[11px] text-[#888888] hover:text-white transition cursor-pointer"
                >
                  Reset
                </button>
              </div>

              {([
                ['exposure', 'Exposure', -50, 50],
                ['contrast', 'Contrast', -50, 50],
                ['warmth', 'Warmth', -50, 50],
                ['fade', 'Fade (Matte Blacks)', 0, 60],
                ['grain', 'Film Grain', 0, 60],
                ['vignette', 'Vignette', 0, 80],
              ] as const).map(([key, label, min, max]) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#ccc]">{label}</span>
                    <span className="font-mono text-[#888888]">{adjust[key]}</span>
                  </div>
                  <input
                    className="chroma-range"
                    type="range"
                    min={min}
                    max={max}
                    value={adjust[key]}
                    onChange={(e) => setAdjust((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => {
                  setCustomName(`${activePreset.name} Mix`);
                  setShowCustomModal(true);
                }}
                className="flex-1 py-2 px-3 rounded-lg bg-[#0c0c0c] hover:bg-[#1c1c1c] border border-[#262626] text-[11px] font-medium text-white transition cursor-pointer"
              >
                + Save Custom Look
              </button>
              <button
                onClick={handleCopySettings}
                className="py-2 px-3 rounded-lg bg-[#0c0c0c] hover:bg-[#1c1c1c] border border-[#262626] text-[11px] text-[#888888] hover:text-white transition cursor-pointer"
                title="Copy JSON settings"
              >
                Copy
              </button>
            </div>
          </div>

          {/* EXPORT FOOTER */}
          <div className="p-4 border-t border-[#262626] bg-[#111111] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-[#0c0c0c] border border-[#262626] rounded-lg p-0.5 flex-1">
                {([
                  ['image/jpeg', 'JPG'],
                  ['image/png', 'PNG'],
                  ['image/webp', 'WEBP'],
                ] as const).map(([fmt, label]) => (
                  <button
                    key={fmt}
                    onClick={() => setExportFormat(fmt)}
                    className={`flex-1 py-1 text-[10px] font-mono rounded-md transition cursor-pointer ${
                      exportFormat === fmt ? 'bg-[#1c1c1c] text-white' : 'text-[#888888] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 w-24">
                <span className="text-[10px] font-mono text-[#888888]">Q</span>
                <input
                  className="chroma-range"
                  type="range"
                  min={60}
                  max={100}
                  value={exportQuality}
                  onChange={(e) => setExportQuality(Number(e.target.value))}
                />
                <span className="text-[10px] font-mono text-white w-7 text-right">{exportQuality}</span>
              </div>
            </div>

            <button
              onClick={handleExport}
              className="w-full py-2.5 rounded-xl bg-[#d62828] hover:bg-[#b91c1c] text-white text-xs font-semibold tracking-wide transition shadow-[0_4px_20px_rgba(214,40,40,0.3)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
              </svg>
              <span>Export Full Resolution</span>
            </button>
          </div>
        </aside>
      </main>

      {/* TOAST */}
      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#1c1c1c] border border-[#3a3a3a] text-xs text-white shadow-2xl z-50">
          {toastMsg}
        </div>
      )}

      {/* SAVE CUSTOM MODAL */}
      {showCustomModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#141414] border border-[#262626] rounded-2xl p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-semibold text-white">Save Custom Preset</h3>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g. Midnight Leica M9"
              autoFocus
              className="w-full bg-[#0c0c0c] border border-[#262626] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d62828]"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCustomModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#888888] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCustom}
                className="px-4 py-1.5 rounded-lg bg-[#d62828] text-white text-xs font-medium hover:bg-[#b91c1c] cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;