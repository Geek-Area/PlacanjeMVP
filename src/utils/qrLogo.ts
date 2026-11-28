const STORAGE_KEY = 'qrLogo';
const MAX_LOGO_DIMENSION = 256;
// Fraction of the QR code's width taken by the logo. With error-correction
// level H (~30% recoverable) a centered logo up to ~22% wide stays scannable.
const LOGO_SIZE_RATIO = 0.22;

export const loadQrLogo = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const saveQrLogo = (logo: string | null): void => {
  try {
    if (logo) localStorage.setItem(STORAGE_KEY, logo);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage full or blocked — the logo still works for this session.
  }
};

/**
 * Read an uploaded image file and downscale it to a small PNG data URL, so it
 * fits in localStorage and keeps the inline QR SVG light. A data URL (not an
 * object URL) is required so the logo survives SVG serialization when the QR
 * code or the slip is exported as PNG.
 */
export const readLogoFile = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Fajl nije slika'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Greška pri čitanju fajla'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Slika ne može da se učita'));
      img.onload = () => {
        const scale = Math.min(1, MAX_LOGO_DIMENSION / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });

/**
 * Props for qrcode.react's QRCodeSVG: with a logo, raise error correction to H
 * and punch out the modules behind the logo; without one, keep level M.
 */
export const qrLogoProps = (logo: string | null | undefined, size: number) =>
  logo
    ? {
        level: 'H' as const,
        imageSettings: {
          src: logo,
          width: Math.round(size * LOGO_SIZE_RATIO),
          height: Math.round(size * LOGO_SIZE_RATIO),
          excavate: true,
        },
      }
    : { level: 'M' as const };
