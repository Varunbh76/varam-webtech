/**
 * Client-side image optimization utility for VarAm Builder Studio.
 * Resizes uploaded images and exports lightweight WebP/JPEG data URLs.
 */

export async function optimizeImageFile(
  file,
  { maxWidth = 1000, maxHeight = 1000, quality = 0.78, maxBytes = 28000 } = {}
) {
  if (!file) throw new Error('No file selected.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a valid image file (PNG, JPG, WebP, or SVG).');
  }

  // Keep tiny SVGs directly if under maxBytes
  if (file.type === 'image/svg+xml' && file.size <= maxBytes) {
    const dataUrl = await readAsDataUrl(file);
    return {
      dataUrl,
      width: 256,
      height: 256,
      sizeBytes: dataUrl.length,
      name: file.name,
      mimeType: file.type,
    };
  }

  const rawDataUrl = await readAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
  let targetWidth = Math.max(1, Math.round(img.width * scale));
  let targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // Prefer WebP with PNG transparency preservation or JPEG fallback
  const outputMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
  let currentQuality = quality;
  let resultUrl = '';

  for (let attempt = 0; attempt < 4; attempt++) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    resultUrl = canvas.toDataURL(outputMime, currentQuality);

    if (resultUrl.length <= maxBytes || attempt === 3) break;
    currentQuality = Math.max(0.42, currentQuality - 0.14);
    targetWidth = Math.max(160, Math.round(targetWidth * 0.78));
    targetHeight = Math.max(160, Math.round(targetHeight * 0.78));
  }

  return {
    dataUrl: resultUrl,
    width: targetWidth,
    height: targetHeight,
    sizeBytes: resultUrl.length,
    name: file.name,
    mimeType: outputMime,
  };
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    img.src = src;
  });
}

export function isValidMediaUrl(url) {
  if (!url) return true;
  if (url.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
