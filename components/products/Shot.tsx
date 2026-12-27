import Image from "next/image";

/** A real screen, or a piece of one: [file, width, height, what it shows]. */
export type Piece = readonly [src: string, w: number, h: number, alt: string];

/** A picture from one of our products. `single` is for products with one look; the others have a dark one, in a file ending in -dark. */
export function Shot({ piece: [src, w, h, alt], sizes, single = false, className }: { piece: Piece; sizes: string; single?: boolean; className?: string }) {
  return <Image src={`/images/products/${src}${single ? "" : "-dark"}.webp`} alt={alt} width={w} height={h} sizes={sizes} loading="lazy" draggable={false} className={className} />;
}
