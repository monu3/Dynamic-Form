export const THANKS_TEMPLATES = [
  ['classic', 'Classic receipt'],
  ['celebration', 'Celebration'],
  ['minimal', 'Minimal'],
  ['redirect', 'Redirect']
];

// Forms use one calm, consistent look. Older theme values are ignored so
// existing forms also switch to the simple soft default.
export function themeClass() {
  return 'surface-white radius-soft shadow-soft density-comfortable font-modern';
}
