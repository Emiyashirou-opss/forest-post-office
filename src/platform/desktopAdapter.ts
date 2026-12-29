import type { PlatformBridge, WindowIconKind } from './bridge';
import { webAdapter } from './webAdapter';

interface DesktopBridgeAPI {
  loadRawState(key: string): string | null;
  saveRawState(key: string, value: string): boolean;
  setWindowMeta(title: string, iconKind: WindowIconKind): void;
  onForceDecoy(cb: () => void): () => void;
}

declare global {
  interface Window {
    desktopBridge?: DesktopBridgeAPI;
  }
}

export function hasDesktopBridge(): boolean {
  return typeof window !== 'undefined' && Boolean(window.desktopBridge);
}

export const desktopAdapter: PlatformBridge = {
  isDesktop: true,

  loadRawState(key: string): string | null {
    const bridge = window.desktopBridge;
    if (!bridge) return webAdapter.loadRawState(key);
    try {
      return bridge.loadRawState(key);
    } catch {
      return null;
    }
  },

  saveRawState(key: string, value: string): boolean {
    const bridge = window.desktopBridge;
    if (!bridge) return webAdapter.saveRawState(key, value);
    try {
      return bridge.saveRawState(key, value);
    } catch {
      return false;
    }
  },

  setWindowMeta(title: string, faviconHref: string, iconKind: WindowIconKind = 'word'): void {
    webAdapter.setWindowMeta(title, faviconHref, iconKind);
    try {
      window.desktopBridge?.setWindowMeta(title, iconKind);
    } catch {
      // Ignore IPC meta errors gracefully
    }
  },

  subscribeBossKey(cb: () => void): () => void {
    return webAdapter.subscribeBossKey(cb);
  },

  subscribeForceDecoy(cb: () => void): () => void {
    if (!window.desktopBridge) return () => {};
    return window.desktopBridge.onForceDecoy(cb);
  },

  subscribeWindowBlur(cb: () => void): () => void {
    return webAdapter.subscribeWindowBlur(cb);
  },
};
