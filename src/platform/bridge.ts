export type WindowIconKind = 'word' | 'wps' | 'game';

export interface PlatformBridge {
  readonly isDesktop: boolean;
  loadRawState(key: string): string | null;
  saveRawState(key: string, value: string): boolean;
  setWindowMeta(title: string, faviconHref: string, iconKind?: WindowIconKind): void;
  subscribeBossKey(cb: () => void): () => void;
  subscribeForceDecoy?(cb: () => void): () => void;
  subscribeWindowBlur(cb: () => void): () => void;
}
