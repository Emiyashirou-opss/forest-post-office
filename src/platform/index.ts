import type { PlatformBridge } from './bridge';
import { desktopAdapter, hasDesktopBridge } from './desktopAdapter';
import { webAdapter } from './webAdapter';

export const platformBridge: PlatformBridge = hasDesktopBridge() ? desktopAdapter : webAdapter;
export { FAVICON_GAME, FAVICON_WORD, FAVICON_WPS } from './webAdapter';
export type { PlatformBridge, WindowIconKind } from './bridge';
