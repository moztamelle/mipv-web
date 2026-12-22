/** Nenhuma imagem enviada à API passa deste tamanho. */
export const MAX_IMAGEM_BYTES = 500 * 1024;

const paraBlob = (canvas: HTMLCanvasElement, qualidade: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', qualidade));

/**
 * Reduz uma imagem a JPEG até 500 KB: primeiro baixa a qualidade, depois as dimensões.
 * maxSide: lado maior inicial em píxeis. Se o browser não a conseguir ler, devolve-a como está (a API decide).
 */
export async function compressImage(file: File, maxSide = 1920): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    // A rotação das fotos de telemóvel (EXIF) é aplicada
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return file;
  }
  const maior = Math.max(bitmap.width, bitmap.height);
  let lado = Math.min(maxSide, maior);
  let qualidade = 0.85;
  let ultimo: Blob | null = null;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  for (let tentativa = 0; tentativa < 15; tentativa++) {
    const escala = lado / maior;
    canvas.width = Math.max(1, Math.round(bitmap.width * escala));
    canvas.height = Math.max(1, Math.round(bitmap.height * escala));
    // O JPEG não tem transparência: fundo branco, como na API
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    ultimo = await paraBlob(canvas, qualidade);
    if (!ultimo) return file;
    if (ultimo.size <= MAX_IMAGEM_BYTES) break;
    // A qualidade desce até 0,5; a partir daí, a imagem encolhe 20% de cada vez
    if (qualidade > 0.55) qualidade -= 0.1;
    else lado *= 0.8;
  }
  bitmap.close();
  if (!ultimo) return file;
  return new File([ultimo], `${file.name.replace(/\.[^.]+$/, '') || 'imagem'}.jpg`, { type: 'image/jpeg' });
}
