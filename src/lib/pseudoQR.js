/* Deterministic QR-ish fallback used when the remote QR image cannot load. */
export function drawPseudoQR(cv, seedStr) {
  const n = 25;
  const s = 10;
  cv.width = cv.height = n * s;
  cv.style.width = '100%';
  cv.style.maxWidth = '148px';
  cv.style.borderRadius = '10px';
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  let h = 2166136261;
  for (const ch of seedStr) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => {
    h ^= h << 13;
    h ^= h >>> 7;
    h ^= h << 15;
    return (h >>> 0) / 4294967296;
  };
  ctx.fillStyle = '#191A1E';
  const set = (x, y) => ctx.fillRect(x * s, y * s, s, s);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (rnd() > 0.52) set(x, y);
  const finder = (fx, fy) => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(fx * s, fy * s, 7 * s, 7 * s);
    ctx.fillStyle = '#191A1E';
    ctx.fillRect(fx * s, fy * s, 7 * s, 7 * s);
    ctx.fillStyle = '#fff';
    ctx.fillRect((fx + 1) * s, (fy + 1) * s, 5 * s, 5 * s);
    ctx.fillStyle = '#191A1E';
    ctx.fillRect((fx + 2) * s, (fy + 2) * s, 3 * s, 3 * s);
  };
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
}
