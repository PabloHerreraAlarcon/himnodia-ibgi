import {
  PROFILE_IMAGE_MAX_EDGE,
  PROFILE_IMAGE_MAX_OUTPUT_BYTES,
  PROFILE_IMAGE_MAX_SOURCE_BYTES,
  PROFILE_IMAGE_QUALITY,
} from './user-profile';

const ACCEPTED_SOURCE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function optimizeProfileImage(file: File): Promise<Blob> {
  if (!ACCEPTED_SOURCE_TYPES.has(file.type)) throw new Error('Selecciona una imagen JPG, PNG o WebP.');
  if (file.size > PROFILE_IMAGE_MAX_SOURCE_BYTES) throw new Error('La imagen original no puede superar 5 MB.');

  const source = await loadImageSource(file);
  try {
    const side = Math.min(source.width, source.height);
    const outputSize = Math.min(side, PROFILE_IMAGE_MAX_EDGE);
    if (!side || !outputSize) throw new Error('No pudimos leer las dimensiones de la imagen.');

    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Este navegador no permite preparar la imagen.');

    const sourceX = (source.width - side) / 2;
    const sourceY = (source.height - side) / 2;
    context.fillStyle = '#f7f6f1';
    context.fillRect(0, 0, outputSize, outputSize);
    context.drawImage(source, sourceX, sourceY, side, side, 0, 0, outputSize, outputSize);

    const blob = await optimizedCanvasBlob(canvas);
    if (!blob || blob.type !== 'image/webp') throw new Error('El navegador no pudo convertir la foto a WebP.');
    return blob;
  } finally {
    source.close?.();
  }
}

type ImageSource = CanvasImageSource & { width: number; height: number; close?: () => void };

async function loadImageSource(file: File): Promise<ImageSource> {
  if ('createImageBitmap' in window) return createImageBitmap(file);

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('No pudimos leer la imagen seleccionada.'));
      image.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function optimizedCanvasBlob(canvas: HTMLCanvasElement) {
  for (const quality of [PROFILE_IMAGE_QUALITY, 0.74, 0.66, 0.58]) {
    const blob = await canvasBlob(canvas, quality);
    if (!blob || blob.type !== 'image/webp') return blob;
    if (blob.size <= PROFILE_IMAGE_MAX_OUTPUT_BYTES) return blob;
  }
  throw new Error('La imagen optimizada sigue siendo demasiado pesada. Prueba con otra fotografía.');
}

function canvasBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
}
