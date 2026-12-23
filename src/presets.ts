import type { FilmPreset, ColorAdjustments } from './types'
import { DEFAULT_ADJUSTMENTS } from './engine'

const base = (overrides: Partial<ColorAdjustments>): ColorAdjustments => ({
  ...DEFAULT_ADJUSTMENTS,
  ...overrides,
  splitToning: {
    ...DEFAULT_ADJUSTMENTS.splitToning,
    ...(overrides.splitToning ?? {}),
  },
})

const S_CURVE = [{ x: 0, y: 4 }, { x: 64, y: 52 }, { x: 192, y: 204 }, { x: 255, y: 252 }]
const SOFT_CURVE = [{ x: 0, y: 14 }, { x: 64, y: 68 }, { x: 192, y: 196 }, { x: 255, y: 246 }]
const PUNCH_CURVE = [{ x: 0, y: 0 }, { x: 60, y: 40 }, { x: 190, y: 214 }, { x: 255, y: 255 }]
const FADE_CURVE = [{ x: 0, y: 22 }, { x: 64, y: 62 }, { x: 192, y: 194 }, { x: 255, y: 240 }]

export const FILM_PRESETS: FilmPreset[] = [
  {
    id: 'original',
    name: 'Original',
    brand: 'Default',
    category: 'color',
    description: 'Исходное изображение без обработки.',
    adjustments: DEFAULT_ADJUSTMENTS,
  },

  // === FUJIFILM ===
  {
    id: 'fuji-classic-chrome',
    name: 'Classic Chrome',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Сдержанные цвета, глубокие тени и документальный контраст.',
    adjustments: base({
      contrast: 18, clarity: 15, saturation: -18, vibrance: 6, temperature: -4, fade: 10,
      grain: 16, grainSize: 1.1, vignette: 12,
      splitToning: { shadowsHue: 205, shadowsSat: 12, highlightsHue: 42, highlightsSat: 8, balance: -10 },
      curveRGB: [{ x: 0, y: 12 }, { x: 64, y: 54 }, { x: 192, y: 198 }, { x: 255, y: 245 }],
    }),
  },
  {
    id: 'fuji-classic-neg',
    name: 'Classic Neg',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Винтажный контраст, тёплые света и прохладные зеленоватые тени.',
    adjustments: base({
      contrast: 24, clarity: 12, saturation: -12, vibrance: 14, temperature: 6, tint: -6, fade: 8,
      grain: 20, grainSize: 1.2, vignette: 15,
      splitToning: { shadowsHue: 175, shadowsSat: 14, highlightsHue: 36, highlightsSat: 12, balance: -12 },
      curveRGB: S_CURVE,
    }),
  },
  {
    id: 'fuji-velvia-50',
    name: 'Velvia 50',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Ультранасыщенный слайд для пейзажей и горных закатов.',
    adjustments: base({
      contrast: 26, clarity: 20, saturation: 28, vibrance: 22, temperature: 4, tint: 4,
      grain: 8, grainSize: 0.8, vignette: 14,
      curveRGB: PUNCH_CURVE,
    }),
  },
  {
    id: 'fuji-provia-100f',
    name: 'Provia 100F',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Нейтральная слайдовая точность с чистым контрастом.',
    adjustments: base({
      contrast: 14, clarity: 10, saturation: 8, vibrance: 10, temperature: -2,
      grain: 7, grainSize: 0.8, vignette: 8,
      curveRGB: S_CURVE,
    }),
  },
  {
    id: 'fuji-astia-100f',
    name: 'Astia 100F',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Мягкий контраст и деликатная передача оттенков кожи.',
    adjustments: base({
      exposure: 0.08, contrast: -4, saturation: 4, vibrance: 14, temperature: 6, fade: 8,
      grain: 8, grainSize: 0.9, vignette: 6,
      curveRGB: SOFT_CURVE,
    }),
  },
  {
    id: 'fuji-eterna',
    name: 'Eterna Cinema',
    brand: 'Fujifilm',
    category: 'cinema',
    description: 'Кинематографичный мягкий контраст и глубокие спокойные тени.',
    adjustments: base({
      contrast: -10, clarity: -6, saturation: -24, vibrance: 4, temperature: -6, tint: -4, fade: 22,
      grain: 15, grainSize: 1.1, vignette: 10,
      splitToning: { shadowsHue: 195, shadowsSat: 14, highlightsHue: 45, highlightsSat: 8, balance: -10 },
      curveRGB: FADE_CURVE,
    }),
  },
  {
    id: 'fuji-reala-ace',
    name: 'Reala Ace',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Чистые натуральные цвета с плотным современным контрастом.',
    adjustments: base({
      contrast: 16, clarity: 14, saturation: -4, vibrance: 12, temperature: 2,
      grain: 10, grainSize: 0.9, vignette: 8,
      curveRGB: S_CURVE,
    }),
  },
  {
    id: 'fuji-pro-400h',
    name: 'Pro 400H',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Воздушные пастельные света с лёгким бирюзовым оттенком.',
    adjustments: base({
      exposure: 0.16, contrast: -8, saturation: -10, vibrance: 10, temperature: -6, tint: -8, fade: 14,
      grain: 12, grainSize: 1.0, vignette: 4,
      splitToning: { shadowsHue: 170, shadowsSat: 10, highlightsHue: 48, highlightsSat: 8, balance: 10 },
      curveRGB: SOFT_CURVE,
    }),
  },
  {
    id: 'fuji-superia-400',
    name: 'Superia X-TRA 400',
    brand: 'Fujifilm',
    category: 'color',
    description: 'Повседневная уличная плёнка с лёгкой зеленцой в тенях.',
    adjustments: base({
      contrast: 12, saturation: 6, vibrance: 10, temperature: -4, tint: -10, fade: 10,
      grain: 22, grainSize: 1.2, vignette: 12,
      splitToning: { shadowsHue: 155, shadowsSat: 12, highlightsHue: 42, highlightsSat: 8, balance: -15 },
    }),
  },
  {
    id: 'fuji-acros',
    name: 'Acros 100 II',
    brand: 'Fujifilm',
    category: 'bw',
    description: 'Мелкозернистое Ч/Б с бархатными тенями и чистыми светами.',
    adjustments: base({
      saturation: -100, contrast: 28, clarity: 22, grain: 20, grainSize: 0.9, vignette: 16,
      curveRGB: [{ x: 0, y: 6 }, { x: 55, y: 40 }, { x: 185, y: 202 }, { x: 255, y: 250 }],
    }),
  },

  // === KODAK ===
  {
    id: 'kodak-portra-160',
    name: 'Portra 160',
    brand: 'Kodak',
    category: 'color',
    description: 'Максимально чистая и деликатная портретная плёнка.',
    adjustments: base({
      exposure: 0.1, temperature: 8, tint: -2, contrast: -8, fade: 12, saturation: -8, vibrance: 10,
      grain: 9, grainSize: 0.9,
      splitToning: { shadowsHue: 30, shadowsSat: 5, highlightsHue: 46, highlightsSat: 10, balance: 15 },
      curveRGB: SOFT_CURVE,
    }),
  },
  {
    id: 'kodak-portra-400',
    name: 'Portra 400',
    brand: 'Kodak',
    category: 'color',
    description: 'Тёплая мягкая кожа, воздушные света и деликатный fade.',
    adjustments: base({
      exposure: 0.12, temperature: 12, tint: -4, contrast: -6, fade: 16, saturation: -6, vibrance: 10,
      grain: 14, grainSize: 1.1,
      splitToning: { shadowsHue: 32, shadowsSat: 6, highlightsHue: 45, highlightsSat: 14, balance: 15 },
      curveRGB: [{ x: 0, y: 16 }, { x: 70, y: 74 }, { x: 190, y: 196 }, { x: 255, y: 248 }],
    }),
  },
  {
    id: 'kodak-portra-800',
    name: 'Portra 800',
    brand: 'Kodak',
    category: 'color',
    description: 'Более тёплая, насыщенная и зернистая версия Portra.',
    adjustments: base({
      exposure: 0.08, temperature: 18, tint: 2, contrast: 8, fade: 10, saturation: 8, vibrance: 14,
      grain: 24, grainSize: 1.3, vignette: 10,
      splitToning: { shadowsHue: 28, shadowsSat: 8, highlightsHue: 42, highlightsSat: 16, balance: 10 },
      curveRGB: S_CURVE,
    }),
  },
  {
    id: 'kodak-gold-200',
    name: 'Gold 200',
    brand: 'Kodak',
    category: 'color',
    description: 'Ностальгическое золотистое тепло солнечных кадров.',
    adjustments: base({
      exposure: 0.06, temperature: 22, tint: -2, contrast: 10, fade: 12, saturation: 6, vibrance: 12,
      grain: 18, grainSize: 1.2, vignette: 12,
      splitToning: { shadowsHue: 42, shadowsSat: 10, highlightsHue: 48, highlightsSat: 20, balance: 20 },
    }),
  },
  {
    id: 'kodak-ektar-100',
    name: 'Ektar 100',
    brand: 'Kodak',
    category: 'color',
    description: 'Высокий контраст, сочные красные и синие, мелкое зерно.',
    adjustments: base({
      contrast: 22, clarity: 16, saturation: 20, vibrance: 18, temperature: 6,
      grain: 8, grainSize: 0.8, vignette: 14,
      curveRGB: PUNCH_CURVE,
    }),
  },
  {
    id: 'kodak-colorplus-200',
    name: 'ColorPlus 200',
    brand: 'Kodak',
    category: 'color',
    description: 'Тёплый янтарный оттенок и мягкие винтажные тени.',
    adjustments: base({
      temperature: 20, tint: -4, contrast: 6, fade: 16, saturation: -4, vibrance: 8,
      grain: 20, grainSize: 1.2, vignette: 10,
      splitToning: { shadowsHue: 38, shadowsSat: 10, highlightsHue: 46, highlightsSat: 16, balance: 15 },
      curveRGB: FADE_CURVE,
    }),
  },
  {
    id: 'kodak-ultramax-400',
    name: 'UltraMax 400',
    brand: 'Kodak',
    category: 'color',
    description: 'Яркий контрастный негатив с выраженным зерном.',
    adjustments: base({
      contrast: 16, saturation: 14, vibrance: 12, temperature: 8, tint: 4, fade: 8,
      grain: 26, grainSize: 1.3, vignette: 14,
      splitToning: { shadowsHue: 220, shadowsSat: 10, highlightsHue: 45, highlightsSat: 14, balance: 0 },
    }),
  },
  {
    id: 'kodak-ektachrome-e100',
    name: 'Ektachrome E100',
    brand: 'Kodak',
    category: 'color',
    description: 'Холодноватый чистый слайд с резкими голубыми небесами.',
    adjustments: base({
      contrast: 20, clarity: 16, saturation: 12, vibrance: 14, temperature: -10,
      grain: 7, grainSize: 0.8, vignette: 10,
      splitToning: { shadowsHue: 210, shadowsSat: 10, highlightsHue: 200, highlightsSat: 6, balance: -10 },
      curveRGB: S_CURVE,
    }),
  },
  {
    id: 'kodak-trix-400',
    name: 'Tri-X 400',
    brand: 'Kodak',
    category: 'bw',
    description: 'Легендарный репортажный монохром с жёстким зерном.',
    adjustments: base({
      saturation: -100, contrast: 36, clarity: 26, grain: 36, grainSize: 1.4, vignette: 18,
      curveRGB: PUNCH_CURVE,
    }),
  },
  {
    id: 'kodak-tmax-400',
    name: 'T-Max 400',
    brand: 'Kodak',
    category: 'bw',
    description: 'Современный Ч/Б с чистыми полутонами и аккуратным зерном.',
    adjustments: base({
      saturation: -100, contrast: 22, clarity: 18, grain: 16, grainSize: 0.9, vignette: 10,
      curveRGB: S_CURVE,
    }),
  },

  // === CINESTILL ===
  {
    id: 'cinestill-800t',
    name: 'CineStill 800T',
    brand: 'CineStill',
    category: 'cinema',
    description: 'Ночная киношная плёнка: холодные тени и ореолы вокруг огней.',
    adjustments: base({
      temperature: -20, tint: 6, contrast: 16, clarity: 10, fade: 12, halation: 48,
      grain: 26, grainSize: 1.3, vignette: 18,
      splitToning: { shadowsHue: 195, shadowsSat: 24, highlightsHue: 16, highlightsSat: 18, balance: -15 },
    }),
  },
  {
    id: 'cinestill-50d',
    name: 'CineStill 50D',
    brand: 'CineStill',
    category: 'cinema',
    description: 'Дневная киноплёнка: тёплый золотой свет и мягкие ореолы.',
    adjustments: base({
      temperature: 12, contrast: 10, fade: 10, halation: 28, saturation: 4, vibrance: 10,
      grain: 10, grainSize: 0.9, vignette: 10,
      splitToning: { shadowsHue: 200, shadowsSat: 8, highlightsHue: 38, highlightsSat: 16, balance: 10 },
    }),
  },
  {
    id: 'cinestill-400d',
    name: 'CineStill 400D',
    brand: 'CineStill',
    category: 'cinema',
    description: 'Универсальный кино-негатив с мягким контрастом и halation.',
    adjustments: base({
      temperature: 8, contrast: 8, fade: 14, halation: 34, saturation: -2, vibrance: 10,
      grain: 18, grainSize: 1.1, vignette: 12,
      splitToning: { shadowsHue: 195, shadowsSat: 12, highlightsHue: 30, highlightsSat: 14, balance: 5 },
    }),
  },
  {
    id: 'cinestill-xx',
    name: 'Double-X 5222',
    brand: 'CineStill',
    category: 'cinema',
    description: 'Чёрно-белая голливудская киноплёнка с глубокой фактурой.',
    adjustments: base({
      saturation: -100, contrast: 30, clarity: 20, fade: 12, halation: 20,
      grain: 28, grainSize: 1.3, vignette: 18,
      curveRGB: S_CURVE,
    }),
  },

  // === ILFORD ===
  {
    id: 'ilford-hp5',
    name: 'HP5 Plus 400',
    brand: 'Ilford',
    category: 'bw',
    description: 'Классическая репортажная Ч/Б плёнка с мягким зерном.',
    adjustments: base({
      saturation: -100, contrast: 16, fade: 18, grain: 34, grainSize: 1.4, vignette: 14,
      curveRGB: [{ x: 0, y: 18 }, { x: 64, y: 60 }, { x: 192, y: 196 }, { x: 255, y: 242 }],
    }),
  },
  {
    id: 'ilford-fp4',
    name: 'FP4 Plus 125',
    brand: 'Ilford',
    category: 'bw',
    description: 'Детализированный среднеконтрастный монохром.',
    adjustments: base({
      saturation: -100, contrast: 20, clarity: 18, fade: 8, grain: 14, grainSize: 0.9, vignette: 10,
    }),
  },
  {
    id: 'ilford-delta-3200',
    name: 'Delta 3200',
    brand: 'Ilford',
    category: 'bw',
    description: 'Ночной монохром с крупным художественным зерном.',
    adjustments: base({
      saturation: -100, contrast: 26, clarity: 14, fade: 22, grain: 52, grainSize: 1.8, vignette: 24,
      curveRGB: FADE_CURVE,
    }),
  },
  {
    id: 'ilford-panf-50',
    name: 'Pan F Plus 50',
    brand: 'Ilford',
    category: 'bw',
    description: 'Высокий контраст, глубокий чёрный и почти нет зерна.',
    adjustments: base({
      saturation: -100, contrast: 42, clarity: 24, grain: 8, grainSize: 0.8, vignette: 16,
      curveRGB: PUNCH_CURVE,
    }),
  },

  // === AGFA & LOMOGRAPHY ===
  {
    id: 'agfa-vista-200',
    name: 'Agfa Vista 200',
    brand: 'Agfa',
    category: 'color',
    description: 'Фирменные тёплые красные и лёгкая ретро-дымка.',
    adjustments: base({
      temperature: 14, tint: 6, contrast: 12, fade: 14, saturation: 8, vibrance: 10,
      grain: 20, grainSize: 1.2, vignette: 12,
      splitToning: { shadowsHue: 220, shadowsSat: 8, highlightsHue: 18, highlightsSat: 14, balance: 10 },
    }),
  },
  {
    id: 'agfa-apx-400',
    name: 'Agfa APX 400',
    brand: 'Agfa',
    category: 'bw',
    description: 'Сдержанное европейское Ч/Б с широкой тональностью.',
    adjustments: base({
      saturation: -100, contrast: 18, fade: 14, grain: 28, grainSize: 1.3, vignette: 12,
    }),
  },
  {
    id: 'agfa-ultra-100',
    name: 'Agfa Ultra 100',
    brand: 'Agfa',
    category: 'color',
    description: 'Максимально яркие цвета с акцентом на красные и синие.',
    adjustments: base({
      contrast: 22, saturation: 32, vibrance: 20, temperature: 6,
      grain: 14, grainSize: 1.0, vignette: 14,
      curveRGB: PUNCH_CURVE,
    }),
  },
  {
    id: 'lomo-cn-400',
    name: 'Color Negative 400',
    brand: 'Lomography',
    category: 'color',
    description: 'Яркая ломография с выраженной виньеткой и зерном.',
    adjustments: base({
      contrast: 24, saturation: 20, vibrance: 14, temperature: 10,
      grain: 32, grainSize: 1.4, vignette: 34,
      curveRGB: S_CURVE,
    }),
  },
  {
    id: 'lomo-metropolis',
    name: 'LomoChrome Metropolis',
    brand: 'Lomography',
    category: 'color',
    description: 'Приглушённый индустриальный урбан с холодными акцентами.',
    adjustments: base({
      contrast: 26, clarity: 22, saturation: -42, temperature: -8, tint: -8, fade: 16,
      grain: 28, grainSize: 1.4, vignette: 24,
      splitToning: { shadowsHue: 185, shadowsSat: 16, highlightsHue: 42, highlightsSat: 10, balance: -15 },
    }),
  },

  // === CAMERA PROFILES ===
  {
    id: 'cam-leica-m6',
    name: 'Leica M6 Look',
    brand: 'Leica',
    category: 'camera',
    description: 'Характерный микроконтраст, плотные чёрные и благородные полутона.',
    adjustments: base({
      contrast: 22, clarity: 28, saturation: -8, vibrance: 10, temperature: 4, vignette: 22,
      grain: 18, grainSize: 1.0,
      splitToning: { shadowsHue: 220, shadowsSat: 6, highlightsHue: 38, highlightsSat: 10, balance: 5 },
      curveRGB: [{ x: 0, y: 4 }, { x: 60, y: 50 }, { x: 195, y: 205 }, { x: 255, y: 248 }],
    }),
  },
  {
    id: 'cam-leica-m11',
    name: 'Leica M11 Color',
    brand: 'Leica',
    category: 'camera',
    description: 'Чистый цифровой цвет Leica с объёмной резкостью и глубиной.',
    adjustments: base({
      contrast: 16, clarity: 22, saturation: -4, vibrance: 12, temperature: 2, vignette: 14,
      grain: 6, grainSize: 0.8,
      curveRGB: S_CURVE,
    }),
  },
  {
    id: 'cam-leica-monochrom',
    name: 'Leica M Monochrom',
    brand: 'Leica',
    category: 'camera',
    description: 'Жёсткий уличный монохром с выразительной фактурой.',
    adjustments: base({
      saturation: -100, contrast: 38, clarity: 35, grain: 22, grainSize: 1.0, vignette: 25,
      curveRGB: [{ x: 0, y: 0 }, { x: 64, y: 42 }, { x: 190, y: 210 }, { x: 255, y: 255 }],
    }),
  },
  {
    id: 'cam-leica-q3',
    name: 'Leica Q3 Street',
    brand: 'Leica',
    category: 'camera',
    description: 'Резкий современный стрит-профиль с чистыми тенями.',
    adjustments: base({
      contrast: 18, clarity: 24, saturation: -6, vibrance: 10, temperature: -2, vignette: 16,
      grain: 8, grainSize: 0.8,
    }),
  },
  {
    id: 'cam-contax-t2',
    name: 'Contax T2',
    brand: 'Contax',
    category: 'camera',
    description: 'Характер вспышки и объектива Sonnar: тёплый, глянцевый и живой.',
    adjustments: base({
      exposure: 0.1, contrast: 14, clarity: 12, saturation: 4, vibrance: 12, temperature: 10, fade: 8,
      grain: 18, grainSize: 1.1, vignette: 16, halation: 14,
    }),
  },
  {
    id: 'cam-hasselblad-500cm',
    name: 'Hasselblad 500C/M',
    brand: 'Hasselblad',
    category: 'camera',
    description: 'Среднеформатная пластичность, чистый скинтон и плавные переходы.',
    adjustments: base({
      exposure: 0.06, contrast: 8, clarity: 14, saturation: -6, vibrance: 10, temperature: 4, fade: 6,
      grain: 10, grainSize: 0.8, vignette: 10,
      curveRGB: SOFT_CURVE,
    }),
  },
  {
    id: 'cam-mamiya-7',
    name: 'Mamiya 7 II',
    brand: 'Mamiya',
    category: 'camera',
    description: 'Средний формат с бритвенной резкостью и пастельной палитрой.',
    adjustments: base({
      exposure: 0.08, contrast: 10, clarity: 18, saturation: -8, vibrance: 10, fade: 8,
      grain: 9, grainSize: 0.8, vignette: 8,
    }),
  },
  {
    id: 'cam-nikon-fm2',
    name: 'Nikon FM2',
    brand: 'Nikon',
    category: 'camera',
    description: 'Классический репортаж с нейтральным плотным контрастом.',
    adjustments: base({
      contrast: 18, clarity: 16, saturation: -6, vibrance: 8, temperature: -4,
      grain: 20, grainSize: 1.2, vignette: 14,
    }),
  },
  {
    id: 'cam-nikon-f3',
    name: 'Nikon F3',
    brand: 'Nikon',
    category: 'camera',
    description: 'Немного прохладные глубокие тени и фактурный контраст.',
    adjustments: base({
      contrast: 22, clarity: 18, saturation: -10, temperature: -8, fade: 10,
      grain: 22, grainSize: 1.2, vignette: 18,
    }),
  },
  {
    id: 'cam-canon-ae1',
    name: 'Canon AE-1',
    brand: 'Canon',
    category: 'camera',
    description: 'Тёплая винтажная оптика FD с мягкими светами.',
    adjustments: base({
      temperature: 12, contrast: 10, fade: 14, saturation: 4, vibrance: 8,
      grain: 20, grainSize: 1.2, vignette: 18, halation: 12,
    }),
  },
  {
    id: 'cam-olympus-om1',
    name: 'Olympus OM-1',
    brand: 'Olympus',
    category: 'camera',
    description: 'Деликатная цветопередача и лёгкая мягкость объективов Zuiko.',
    adjustments: base({
      contrast: 12, clarity: 8, saturation: -4, vibrance: 12, temperature: 4, fade: 10,
      grain: 16, grainSize: 1.1, vignette: 14,
    }),
  },
  {
    id: 'cam-olympus-xa',
    name: 'Olympus XA',
    brand: 'Olympus',
    category: 'camera',
    description: 'Карманный стрит с заметной виньеткой и тёплой тенью.',
    adjustments: base({
      contrast: 16, saturation: -6, temperature: 6, fade: 12,
      grain: 24, grainSize: 1.3, vignette: 28,
    }),
  },
  {
    id: 'cam-ricoh-gr1v',
    name: 'Ricoh GR1v',
    brand: 'Ricoh',
    category: 'camera',
    description: 'Жёсткий уличный контраст, глубокий чёрный и холодный оттенок.',
    adjustments: base({
      contrast: 28, clarity: 26, saturation: -14, temperature: -6,
      grain: 22, grainSize: 1.2, vignette: 26,
      curveRGB: PUNCH_CURVE,
    }),
  },
  {
    id: 'cam-ricoh-gr-bw',
    name: 'Ricoh GR High Contrast B&W',
    brand: 'Ricoh',
    category: 'camera',
    description: 'Культовый высококонтрастный уличный Ч/Б Дайдо Мориямы.',
    adjustments: base({
      saturation: -100, contrast: 54, clarity: 40, grain: 38, grainSize: 1.5, vignette: 32,
      curveRGB: [{ x: 0, y: 0 }, { x: 75, y: 20 }, { x: 175, y: 235 }, { x: 255, y: 255 }],
    }),
  },
  {
    id: 'cam-pentax-k1000',
    name: 'Pentax K1000',
    brand: 'Pentax',
    category: 'camera',
    description: 'Учебная классика: нейтральный свет и честное плёночное зерно.',
    adjustments: base({
      contrast: 14, saturation: -6, temperature: 4, fade: 10,
      grain: 22, grainSize: 1.2, vignette: 16,
    }),
  },
  {
    id: 'cam-minolta-x700',
    name: 'Minolta X-700',
    brand: 'Minolta',
    category: 'camera',
    description: 'Мягкий контраст Rokkor и тёплые золотистые света.',
    adjustments: base({
      temperature: 10, contrast: 10, fade: 12, saturation: 4, vibrance: 10,
      grain: 18, grainSize: 1.1, vignette: 16,
    }),
  },
  {
    id: 'cam-yashica-t4',
    name: 'Yashica T4',
    brand: 'Yashica',
    category: 'camera',
    description: 'Культовый пойнт-энд-шут с линзой Tessar и сочным контрастом.',
    adjustments: base({
      contrast: 20, clarity: 14, saturation: 8, vibrance: 12, temperature: 6,
      grain: 22, grainSize: 1.2, vignette: 20,
    }),
  },
  {
    id: 'cam-lomo-lcwide',
    name: 'Lomo LC-Wide',
    brand: 'Lomography',
    category: 'camera',
    description: 'Широкоугольная драма с сильной виньеткой и плотным цветом.',
    adjustments: base({
      contrast: 26, saturation: 18, temperature: 8,
      grain: 34, grainSize: 1.5, vignette: 42,
      curveRGB: PUNCH_CURVE,
    }),
  },
]
