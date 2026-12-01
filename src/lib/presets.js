export const PRESETS = [
  {
    id: 'editorial',
    name: 'Editorial',
    accent: '#FF4E1F',
    blurb: 'Warm paper, strong titles',
    theme: { headerStyle: 'solid', surface: 'paper', radius: 'soft', shadow: 'hard', density: 'comfortable', font: 'editorial' }
  },
  {
    id: 'minimal',
    name: 'Minimal',
    accent: '#2B50FF',
    blurb: 'Quiet, airy, focused',
    theme: { headerStyle: 'grid', surface: 'white', radius: 'soft', shadow: 'flat', density: 'spacious', font: 'modern' }
  },
  {
    id: 'bold',
    name: 'Bold',
    accent: '#0E8A5F',
    blurb: 'Tight spacing, high contrast',
    theme: { headerStyle: 'gradient', surface: 'white', radius: 'sharp', shadow: 'hard', density: 'compact', font: 'modern' }
  },
  {
    id: 'noir',
    name: 'Noir',
    accent: '#C77800',
    blurb: 'Dotted cover, mono details',
    theme: { headerStyle: 'dots', surface: 'paper', radius: 'soft', shadow: 'hard', density: 'comfortable', font: 'mono' }
  },
  {
    id: 'soft',
    name: 'Soft',
    accent: '#7A3DFF',
    blurb: 'Rounded, tinted, friendly',
    theme: { headerStyle: 'gradient', surface: 'tint', radius: 'round', shadow: 'soft', density: 'spacious', font: 'modern' }
  },
  {
    id: 'himalaya',
    name: 'Himalaya',
    accent: '#0B7A75',
    blurb: 'Geometric cover, editorial type',
    theme: { headerStyle: 'geometric', surface: 'paper', radius: 'soft', shadow: 'soft', density: 'comfortable', font: 'editorial' }
  }
];

export const HEADER_STYLES = [
  ['solid', 'Solid'],
  ['gradient', 'Gradient'],
  ['grid', 'Grid'],
  ['dots', 'Dots'],
  ['geometric', 'Geometric']
];

export const THANKS_TEMPLATES = [
  ['classic', 'Classic receipt'],
  ['celebration', 'Celebration'],
  ['minimal', 'Minimal'],
  ['redirect', 'Redirect']
];

export function themeClass(theme) {
  const t = theme || {};
  return [
    'surface-' + (t.surface || 'white'),
    'radius-' + (t.radius || 'soft'),
    'shadow-' + (t.shadow || 'hard'),
    'density-' + (t.density || 'comfortable'),
    'font-' + (t.font || 'modern')
  ].join(' ');
}
