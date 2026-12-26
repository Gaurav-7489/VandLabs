import Image from "next/image";

/** A real screen, or a piece of one: [file, width, height, what it shows]. */
export type Piece = readonly [src: string, w: number, h: number, alt: string];

/**
 * A picture from one of our products, in the reader's theme. Both versions are lazy and the unused one
 * has no box, so only the one on screen is downloaded. `single` is for products with one look.
 */
export function Shot({ piece: [src, w, h, alt], sizes, single = false, className }: { piece: Piece; sizes: string; single?: boolean; className?: string }) {
  const img = (theme: "" | "-light" | "-dark", only = "") => (
    <Image src={`/images/products/${src}${theme}.webp`} alt={alt} width={w} height={h} sizes={sizes} loading="lazy" draggable={false} className={[only, className].filter(Boolean).join(" ")} />
  );
  return single ? img("") : (
    <>
      {img("-light", "by-day")}
      {img("-dark", "by-night")}
    </>
  );
}
