export interface RGBPoint {
  x: number
  y: number
}

export interface SplitToning {
  shadowsHue: number
  shadowsSat: number
  highlightsHue: number
  highlightsSat: number
  balance: number // -100 .. 100
}

export interface ColorAdjustments {
  exposure: number      // -2 .. +2 EV
  temperature: number   // -100 .. +100
  tint: number          // -100 .. +100
  brightness: number    // -100 .. +100
  contrast: number      // -100 .. +100
  clarity: number       // -100 .. +100
  fade: number          // 0 .. 100
  vibrance: number      // -100 .. +100
  saturation: number    // -100 .. +100
  hueShift: number      // -180 .. +180
  grain: number         // 0 .. 100
  grainSize: number     // 0.5 .. 3.0
  vignette: number      // 0 .. 100
  halation: number      // 0 .. 100
  splitToning: SplitToning
  curveRGB?: RGBPoint[]
  curveR?: RGBPoint[]
  curveG?: RGBPoint[]
  curveB?: RGBPoint[]
}

export interface FilmPreset {
  id: string
  name: string
  brand: string
  category: 'color' | 'bw' | 'cinema' | 'camera'
  description: string
  adjustments: ColorAdjustments
}
