const { contextBridge, ipcRenderer } = require('electron');

const ALLOWED_KEYS = new Set([
  'typing_journey_state_v1',
  'typing_journey_packs_v1',
  'doc_review_state_v2',
  'doc_review_state_v1',
]);

contextBridge.exposeInMainWorld('desktopBridge', {
  loadRawState(key) {
    if (typeof key !== 'string' || !ALLOWED_KEYS.has(key)) return null;
    return ipcRenderer.sendSync('storage:load', key);
  },
  saveRawState(key, value) {
    if (typeof key !== 'string' || !ALLOWED_KEYS.has(key) || typeof value !== 'string') {
      return false;
    }
    return Boolean(ipcRenderer.sendSync('storage:save', key, value));
  },
  setWindowMeta(title, iconKind) {
    if (typeof title !== 'string') return;
    const safeKind = iconKind === 'wps' || iconKind === 'game' ? iconKind : 'word';
    ipcRenderer.send('window:meta', { title: title.slice(0, 160), iconKind: safeKind });
  },
  onForceDecoy(cb) {
    if (typeof cb !== 'function') return () => {};
    const listener = () => cb();
    ipcRenderer.on('boss:force-decoy', listener);
    return () => ipcRenderer.removeListener('boss:force-decoy', listener);
  },
});
