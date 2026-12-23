/** One-time homepage splash: the head script starts image downloads before hydration. */
export const WELCOME_ASSETS = [
  "/textures/earth-poster.webp",
  "/map/newark-poster.webp",
  "/textures/cloud.png",
  "/textures/earth-day.webp",
  "/textures/earth-night.webp",
  "/textures/earth-specular.webp",
  "/textures/earth-clouds.webp",
  "/images/tunnel/atlas.webp",
  "/images/handshake.webp",
];

export const WELCOME_KEY = "vandlabs-welcome-v1";
export const WELCOME_TIMEOUT = 6000;

export type WelcomeRuntime = {
  started: number;
  loaded: number;
  total: number;
  assets: Promise<void>;
  images: HTMLImageElement[];
  timer: number;
};

declare global {
  interface Window {
    __vlWelcome?: WelcomeRuntime;
    __vlStartWelcome?: () => void;
  }
}

/* A synchronous, tiny bootstrap prevents a flash of the underlying landing page. No third-party assets. */
export const welcomeInitScript = `(() => {
  const key = ${JSON.stringify(WELCOME_KEY)};
  const urls = ${JSON.stringify(WELCOME_ASSETS)};
  window.__vlStartWelcome = () => {
    if (location.pathname !== "/" || window.__vlWelcome) return;
    try { if (localStorage.getItem(key)) return; } catch {}
    try { if (sessionStorage.getItem(key)) return; } catch {}
    try { localStorage.setItem(key, "1"); } catch {}
    try { sessionStorage.setItem(key, "1"); } catch {}
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const runtime = { started: performance.now(), loaded: 0, total: urls.length, images: [] };
    window.__vlWelcome = runtime;
    if (!reduced) document.documentElement.dataset.welcome = "loading";
    runtime.assets = Promise.allSettled(urls.map(url => new Promise(resolve => {
      const image = new Image();
      runtime.images.push(image);
      image.onload = () => { (image.decode ? image.decode().catch(() => {}) : Promise.resolve()).then(() => { runtime.loaded++; resolve(); }); };
      image.onerror = () => { runtime.loaded++; resolve(); };
      image.src = url;
    }))).then(() => {});
    // Even if hydration or asset loading fails, don't ever block the site indefinitely.
    runtime.timer = window.setTimeout(() => { delete document.documentElement.dataset.welcome; }, ${WELCOME_TIMEOUT + 900});
  };
  window.__vlStartWelcome();
})();`;
