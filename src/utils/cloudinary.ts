/**
 * Cloudinary URL builder.
 *
 * Images live at https://res.cloudinary.com/<cloud>/image/upload/<transforms>/<public_id>
 * where `<transforms>` is a comma-separated list (e.g. `f_auto,q_auto,w_800,c_limit`).
 *
 * `f_auto` serves AVIF/WebP/JPEG based on the browser's Accept header.
 * `q_auto` picks a content-aware quality level.
 *
 * Pixel density is handled by `srcset` + `sizes`, not `dpr_auto`: Cloudinary only honours
 * `dpr_auto` when the browser sends client hints (it usually doesn't), and when it does the
 * returned width no longer matches the `srcset` `w` descriptor.
 *
 * In dev (no env), returns the raw publicId so missing config is loud.
 */

type Crop = 'fill' | 'fit' | 'limit';
type Quality = 'auto' | 'auto:best' | 'auto:good' | 'auto:eco' | 'auto:low' | number;

export interface CloudinaryOpts {
  /** Cut this part out of the original first, in its own pixels. */
  crop?: { x: number; y: number; w: number; h: number };
  w?: number;
  h?: number;
  c?: Crop;
  q?: Quality;
  dpr?: 'auto' | number;
  /** Rotation in degrees, clockwise (negative turns it anticlockwise). */
  a?: number;
  /** Gravity for a fill crop: `auto` keeps the subject (faces, people) in frame. */
  g?: 'auto' | 'faces';
  /**
   * Output format. Defaults to `auto`, which lets Cloudinary pick per browser — including JPEG XL
   * for Safari. Name a format to rule that out (see `PolaroidGrid`).
   */
  f?: 'auto' | 'avif' | 'webp' | 'jpg';
  /** Convert to this color space, e.g. `srgb` for photos exported with a wide-color profile. */
  cs?: 'srgb';
  /**
   * Version in the URL (`v2`). Browsers keep a photo for 30 days, so raise this after replacing one
   * under the same public_id. Cloudinary serves the current file whatever the number.
   */
  v?: number;
}

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

export function cloudinaryUrl(publicId: string, opts: CloudinaryOpts = {}): string {
  if (!CLOUD) return publicId;
  const t: string[] = [`f_${opts.f ?? 'auto'}`, `q_${opts.q ?? 'auto'}`];
  if (opts.cs) t.push(`cs_${opts.cs}`);
  if (opts.a) t.push(`a_${opts.a}`);
  if (opts.dpr) t.push(`dpr_${opts.dpr}`);
  if (opts.w) t.push(`w_${opts.w}`);
  if (opts.h) t.push(`h_${opts.h}`);
  if (opts.c) t.push(`c_${opts.c}`);
  if (opts.g) t.push(`g_${opts.g}`);
  const cut = opts.crop ? `c_crop,x_${opts.crop.x},y_${opts.crop.y},w_${opts.crop.w},h_${opts.crop.h}/` : '';
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${cut}${t.join(',')}/${opts.v ? `v${opts.v}/` : ''}${publicId}`;
}

/** Build a srcSet string covering common DPRs / breakpoints. */
export function cloudinarySrcSet(
  publicId: string,
  widths: number[] = [480, 768, 1200, 1800],
  quality?: Quality,
): string {
  return widths
    .map((w) => `${cloudinaryUrl(publicId, { w, c: 'limit', q: quality })} ${w}w`)
    .join(', ');
}

/**
 * Heuristic: anything starting with `debsite/` is a Cloudinary public_id, anything else
 * (e.g. `/placeholder_event.svg`) is a local public asset path.
 */
export const isCloudinaryId = (value: string): boolean => value.startsWith('debsite/');
