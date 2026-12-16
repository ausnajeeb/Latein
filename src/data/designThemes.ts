export type DesignThemeId =
  | 'roman'
  | 'rosen'
  | 'kosmos'
  | 'ozean'
  | 'gaming'
  | 'antike';

export type AccentColorId =
  | 'auto'
  | 'blue'
  | 'rose'
  | 'emerald'
  | 'violet'
  | 'cyan'
  | 'orange'
  | 'amber'
  | 'fuchsia';

export interface DesignThemeMeta {
  id: DesignThemeId;
  name: string;
  tagline: string;
  motionStyle: string;
  uiSignature: string;
  interest: string;
  accentHex: string;
  softHex: string;
  darkPreviewHex: string;
  fontPreviewClass: string;
  cardPreviewClass: string;
  motifType: 'laurel' | 'rose' | 'cosmos' | 'ocean' | 'pixel' | 'sun';
}

export interface AccentColorMeta {
  id: AccentColorId;
  name: string;
  swatchHex: string;
  darkSwatchHex: string;
}

export const DESIGN_THEMES: DesignThemeMeta[] = [
  {
    id: 'roman',
    name: 'Klassisches Rom',
    tagline: 'Ruhige Buch-Typografie, klare Linien & zeitlose Architektur.',
    motionStyle: 'Präzises Einblenden · Rauten-Funken',
    uiSignature: 'Klare Leiste · Schlichte Karten · Fraunces + Jakarta',
    interest: 'Klassik & Fokus',
    accentHex: '#1d4ed8',
    softHex: '#eff6ff',
    darkPreviewHex: '#0f172a',
    fontPreviewClass: 'font-theme-roman font-semibold',
    cardPreviewClass: 'rounded-xl border',
    motifType: 'laurel',
  },
  {
    id: 'rosen',
    name: 'Rosengarten & Poesie',
    tagline: 'Blütenranke in der Leiste, poetische Kursiv-Schrift & samtige Blütenkarten.',
    motionStyle: 'Sanftes Aufblühen · Schwebende Rosenblätter',
    uiSignature: 'Ranken-Leiste · Runde Kapseln · Cormorant + Lora',
    interest: 'Blumen · Kunst & Literatur',
    accentHex: '#be123c',
    softHex: '#fff1f2',
    darkPreviewHex: '#1a0c12',
    fontPreviewClass: 'font-theme-rosen italic font-bold text-lg',
    cardPreviewClass: 'rounded-3xl border-t-4',
    motifType: 'rose',
  },
  {
    id: 'kosmos',
    name: 'Kosmos & Sci-Fi',
    tagline: 'Weltraum-HUD-Leiste, Sternenhimmel, Glas-Panels & Orbitron-Schrift.',
    motionStyle: 'Sternen-Warp · Funkelnde Sterne',
    uiSignature: 'HUD-Leiste · Leuchtende Glas-Panels · Orbitron + Space',
    interest: 'Weltall · Technik & Sci-Fi',
    accentHex: '#6d28d9',
    softHex: '#f5f3ff',
    darkPreviewHex: '#100c1e',
    fontPreviewClass: 'font-theme-kosmos font-bold tracking-wider uppercase text-sm',
    cardPreviewClass: 'rounded-lg border shadow-[0_0_12px_rgba(109,40,217,0.22)]',
    motifType: 'cosmos',
  },
  {
    id: 'ozean',
    name: 'Ozean & Surfen',
    tagline: 'Fließende Meereswelle unter der Leiste, Seeglas-Karten & Wellenkurven.',
    motionStyle: 'Wellen-Gleiten · Aufsteigende Blasen',
    uiSignature: 'Wellen-Leiste · Seeglas-Karten · Outfit-Schrift',
    interest: 'Meer · Reisen & Sommer',
    accentHex: '#0e7490',
    softHex: '#ecfeff',
    darkPreviewHex: '#08171c',
    fontPreviewClass: 'font-theme-ozean font-bold tracking-tight',
    cardPreviewClass: 'rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md border',
    motifType: 'ocean',
  },
  {
    id: 'gaming',
    name: 'Gaming & Retro-Arcade',
    tagline: '8-Bit-Pixel-Schrift, scharfe Quest-Fenster, Pixel-Raster & 3D-Tasten.',
    motionStyle: 'Quest-Pop · Pixel-Herzen & Sterne',
    uiSignature: 'Arcade-HUD · Pixel-Boxen · Silkscreen + Mono',
    interest: 'Gaming · Strategie & Retro',
    accentHex: '#c2410c',
    softHex: '#fff7ed',
    darkPreviewHex: '#16110e',
    fontPreviewClass: 'font-theme-gaming uppercase tracking-wider text-xs font-bold',
    cardPreviewClass: 'rounded-none border-2 shadow-[3px_3px_0_rgba(194,65,12,0.55)]',
    motifType: 'pixel',
  },
  {
    id: 'antike',
    name: 'Pergament & Antike',
    tagline: 'Tempel-Mäander in der Leiste, Stein-Kapitälchen & doppelte Pergamentrahmen.',
    motionStyle: 'Schriftrolle · Goldene Lorbeerfunken',
    uiSignature: 'Mäander-Leiste · Doppelrahmen-Tafeln · Cinzel + Lora',
    interest: 'Geschichte · Bücher & Mythologie',
    accentHex: '#b45309',
    softHex: '#fffbeb',
    darkPreviewHex: '#19130b',
    fontPreviewClass: 'font-theme-antike uppercase tracking-widest text-sm font-bold',
    cardPreviewClass: 'rounded-sm border-2 ring-1 ring-inset ring-amber-500/30',
    motifType: 'sun',
  },
];

export const ACCENT_COLORS: AccentColorMeta[] = [
  { id: 'auto', name: 'Design-Standard', swatchHex: '#64748b', darkSwatchHex: '#94a3b8' },
  { id: 'blue', name: 'Königsblau', swatchHex: '#1d4ed8', darkSwatchHex: '#60a5fa' },
  { id: 'rose', name: 'Rosenrot', swatchHex: '#be123c', darkSwatchHex: '#fb7185' },
  { id: 'emerald', name: 'Smaragd', swatchHex: '#047857', darkSwatchHex: '#34d399' },
  { id: 'violet', name: 'Violett', swatchHex: '#6d28d9', darkSwatchHex: '#a78bfa' },
  { id: 'cyan', name: 'Ozean-Türkis', swatchHex: '#0e7490', darkSwatchHex: '#22d3ee' },
  { id: 'orange', name: 'Arcade-Orange', swatchHex: '#c2410c', darkSwatchHex: '#fb923c' },
  { id: 'amber', name: 'Antik-Gold', swatchHex: '#b45309', darkSwatchHex: '#fbbf24' },
  { id: 'fuchsia', name: 'Neon-Magenta', swatchHex: '#a21caf', darkSwatchHex: '#e879f9' },
];

export function isValidDesignTheme(value: string | null): value is DesignThemeId {
  return DESIGN_THEMES.some((t) => t.id === value);
}

export function isValidAccentColor(value: string | null): value is AccentColorId {
  return ACCENT_COLORS.some((c) => c.id === value);
}

export function getDesignThemeMeta(id: DesignThemeId): DesignThemeMeta {
  return DESIGN_THEMES.find((t) => t.id === id) ?? DESIGN_THEMES[0];
}
