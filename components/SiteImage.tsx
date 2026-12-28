import Image, { type ImageProps } from "next/image";

/**
 * next/image dengan satu aturan: gambar yang tidak perlu lewat loader otomatis diberi
 * `unoptimized`. Pakai ini, bukan next/image langsung.
 *
 * Gambar Sanity (URL absolut) sudah dipotong di CDN Sanity sesuai lebar yang diminta. Sisanya
 * disajikan dari varian buatan scripts/generate-image-variants.mjs.
 *
 * Foto menu (/images/menu/) dulu ikut dikecualikan karena optimizer server pernah menyajikan
 * JPEG berlatar hitam untuk gambar transparan. Sejak variannya dibuat saat build, selalu WebP
 * dengan alpha dan URL tetap, risiko itu tidak ada lagi; yang tersisa cuma foto 220-250 KB
 * yang terkirim utuh ke HP.
 */
export function skipOptimizer(src: ImageProps["src"]) {
  if (typeof src !== "string") return false;
  return /^https?:\/\//.test(src);
}

export default function SiteImage({ alt, unoptimized, ...props }: ImageProps) {
  return <Image {...props} alt={alt} unoptimized={unoptimized ?? skipOptimizer(props.src)} />;
}
