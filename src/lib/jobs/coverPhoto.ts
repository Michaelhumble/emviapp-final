// Re-encode locally to strip camera metadata and avoid uploading original filenames.
export async function prepareCover(file: File): Promise<Blob> {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 ** 2) throw Error('format');
  const image = await createImageBitmap(file);
  try {
    if (!image.width || !image.height || image.width * image.height > 50000000) throw Error('size');
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('canvas');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve,reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(Error('encode')), 'image/jpeg', .88));
  } finally { image.close(); }
}
