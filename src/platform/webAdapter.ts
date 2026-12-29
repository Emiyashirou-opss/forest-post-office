import type { PlatformBridge } from './bridge';

function makeFaviconSvg(bg: string, letter: string, fg = '#ffffff'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${bg}"/><text x="16" y="22.5" font-family="Segoe UI,Arial,sans-serif" font-size="18" font-weight="700" text-anchor="middle" fill="${fg}">${letter}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const FAVICON_WORD = makeFaviconSvg('#2b579a', 'W');
export const FAVICON_WPS = makeFaviconSvg('#2b6de9', 'W');
export const FAVICON_GAME = makeFaviconSvg('#2f855a', 'P', '#fffdf8');

export const webAdapter: PlatformBridge = {
  isDesktop: false,

  loadRawState(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  saveRawState(key: string, value: string): boolean {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },

  setWindowMeta(title: string, faviconHref: string): void {
    document.title = title;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (link.href !== faviconHref) {
      link.href = faviconHref;
    }
  },

  subscribeBossKey(cb: () => void): () => void {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        cb();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  },

  subscribeWindowBlur(cb: () => void): () => void {
    const onBlur = () => cb();
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  },
};
