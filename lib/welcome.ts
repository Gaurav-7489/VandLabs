/** The welcome, once per visit: the head script starts these downloads before hydration. */
export const WELCOME_ASSETS = [
  // the pictures in the letters, in the order in which they open; they are fetched ahead of the others
  "/images/front/studio.webp",
  "/images/day/dusk.webp",
  "/images/day/dawn.webp",
  "/images/globe.webp",
  "/images/day/noon.webp",
  "/images/handshake.webp",
  "/images/statement/mark.webp",
  "/images/day/night.webp",
  // and what the scenes behind it need
  "/map/newark-poster.webp",
  "/textures/cloud.webp",
  "/images/front/site.webp",
  "/images/front/phones.webp",
  "/images/day/morning.webp",
];
const WINDOWS = 8;

export const WELCOME_KEY = "vandlabs-welcome-v1";
/** on a slow connection the visitor is let in after this long, whatever is still on its way */
export const WELCOME_TIMEOUT = 11000;

export type WelcomeRuntime = {
  started: number;
  loaded: number;
  total: number;
  assets: Promise<void>;
  images: HTMLImageElement[];
  timer: number;
  /** what has arrived, by address */
  done: Record<string, true>;
};

declare global {
  interface Window {
    __vlWelcome?: WelcomeRuntime;
    __vlStartWelcome?: () => void;
  }
}

/* Things may wait to be revealed only where scripts run. If the site's own scripts have not arrived after a while,
   nothing waits any longer (components/layout/RevealObserver.tsx). */
export const arrivalScript = `document.documentElement.classList.add("js");setTimeout(()=>{const r=document.documentElement;if(!("alive" in r.dataset))r.classList.remove("js")},7000);`;

/* A synchronous, tiny bootstrap prevents a flash of the underlying landing page. No third-party assets. */
export const welcomeInitScript = `(() => {
  const key = ${JSON.stringify(WELCOME_KEY)};
  const urls = ${JSON.stringify(WELCOME_ASSETS)};
  window.__vlStartWelcome = () => {
    if (location.pathname !== "/" || window.__vlWelcome) return;
    try { if (sessionStorage.getItem(key)) return; } catch {}
    try { sessionStorage.setItem(key, "1"); } catch {}
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const runtime = { started: performance.now(), loaded: 0, total: urls.length, images: [], done: {} };
    window.__vlWelcome = runtime;
    if (!reduced) document.documentElement.dataset.welcome = "loading";
    runtime.assets = Promise.allSettled(urls.map((url, i) => new Promise(resolve => {
      const image = new Image();
      image.fetchPriority = i < ${WINDOWS} ? "high" : "low";
      runtime.images.push(image);
      image.onload = () => { (image.decode ? image.decode().catch(() => {}) : Promise.resolve()).then(() => { runtime.loaded++; runtime.done[url] = true; resolve(); }); };
      image.onerror = () => { runtime.loaded++; runtime.done[url] = true; resolve(); };
      image.src = url;
    }))).then(() => {});
    // Even if hydration or asset loading fails, don't ever block the site indefinitely.
    runtime.timer = window.setTimeout(() => {
      const root = document.documentElement;
      if (root.dataset.welcome !== "loading") return;
      root.dataset.welcome = "lost";
      window.setTimeout(() => { delete root.dataset.welcome; }, 750);
    }, ${WELCOME_TIMEOUT});
  };
  window.__vlStartWelcome();
})();`;
