export function isPdfFile(file) {
  if (!file) return false;
  return file.format === 'pdf' || /\.pdf($|\?)/i.test(file.name || '') || /\.pdf($|\?)/i.test(file.url || '');
}

export function isImageFile(file) {
  if (!file || isPdfFile(file)) return false;
  return file.resourceType === 'image' || /\.(png|jpe?g|gif|webp|avif|svg)($|\?)/i.test(file.name || '');
}

// Cloudinary can render PDF pages as JPGs even when public PDF delivery is restricted.
export function cloudinaryPdfPage(url, page = 1) {
  if (typeof url !== 'string' || !/res\.cloudinary\.com/.test(url) || !/\/image\/upload\//.test(url)) return '';
  const [base, query] = url.split('?');
  const noExt = base.replace(/\.pdf$/i, '');
  const paged = page > 1 ? noExt.replace('/image/upload/', '/image/upload/pg_' + page + '/') : noExt;
  return paged + '.jpg' + (query ? '?' + query : '');
}
