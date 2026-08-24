const textDecoder = new TextDecoder('latin1');

export async function fileMatchesDeclaredType(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const header = textDecoder.decode(bytes);

  if (file.type === 'application/pdf') return header.startsWith('%PDF-');
  if (file.type === 'audio/mpeg') return header.startsWith('ID3') || isMpegFrame(bytes);
  if (file.type === 'audio/wav') return header.startsWith('RIFF') && header.slice(8, 12) === 'WAVE';
  if (file.type === 'audio/ogg') return header.startsWith('OggS');
  if (file.type === 'audio/mp4' || file.type === 'audio/x-m4a') return header.slice(4, 8) === 'ftyp';
  return false;
}

function isMpegFrame(bytes: Uint8Array) {
  return bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}
