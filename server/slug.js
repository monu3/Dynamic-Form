// Public URLs are /<organization>/<form>. Keep the rules identical on client and server.
export function slugify(input) {
  return String(input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

const RESERVED = new Set([
  'api', 'auth', 'esewa', 'public', 'uploads', 'assets', 'app', 'preview', 'admin', 'super',
  'login', 'register', 'logout', 'plan', 'plans', 'forms', 'responses',
  'builder', 'home', 'help', 'terms', 'privacy', 'f', 'www'
]);

export function validSlug(value) {
  const s = String(value || '');
  return /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/.test(s) && !RESERVED.has(s);
}
