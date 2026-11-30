/* Small, UI-neutral helpers carried over from the original single-file app. */

export const id = () => Math.random().toString(36).slice(2, 9);

export const ini = (n) =>
  n
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const ago = (ts) => {
  const s = (Date.now() - ts) / 1e3;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 864e5) return Math.floor(s / 864e5) + 'd ago';
  return new Date(ts).toLocaleDateString();
};

export const fmtD = (ts) =>
  new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');

export const dl = (name, content, type = 'text/plain') => {
  const b = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
