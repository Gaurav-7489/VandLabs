export type Picture = ImageBitmap | HTMLImageElement;

/**
 * A picture, ready to be painted. It is unpacked beside the page, not by the first thing that paints it: that would
 * hold up whoever is scrolling. The colors stay as they are in the file, so it can also be a map.
 */
export async function loadPicture(src: string): Promise<Picture> {
  if ("createImageBitmap" in window) {
    try {
      const file = await fetch(src, { priority: "low" });
      if (file.ok) return await createImageBitmap(await file.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    } catch { /* an older browser: then the usual way */ }
  }
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export const sizeOf = (p: Picture) => ("naturalWidth" in p ? { w: p.naturalWidth, h: p.naturalHeight } : { w: p.width, h: p.height });

/** The next frame. Heavy work that is done one step to a frame is not noticed. */
export const nextFrame = () => new Promise<void>((go) => requestAnimationFrame(() => go()));
