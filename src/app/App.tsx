import React, { useEffect } from 'react';
import { useApp } from './AppContext';
import { StealthShell } from '../skins/stealth/StealthShell';
import { GameShell } from '../skins/game/GameShell';

export const App: React.FC = () => {
  const {
    skin,
    activeView,
    typing,
    setView,
    restartSession,
    toggleSessionPause,
    setShortcutHelpOpen,
    typingSinkRef,
    handleTextInput,
    handleBackspace,
    handleImeComposition,
  } = useApp();

  // Global shortcuts: F2 pause/resume, Ctrl+Enter restart, Alt+1 decoy/map, Alt+2 checklist/stats, ? guide (never during active typing)
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'F2') {
        ev.preventDefault();
        toggleSessionPause();
        return;
      }
      if (ev.ctrlKey && ev.key === 'Enter' && activeView === 'typing') {
        ev.preventDefault();
        restartSession();
        return;
      }
      if (ev.altKey && ev.key === '1') {
        ev.preventDefault();
        setView(skin === 'stealth' ? 'decoy' : 'map');
        return;
      }
      if (ev.altKey && ev.key === '2') {
        ev.preventDefault();
        setView(skin === 'stealth' ? 'checklist' : 'stats');
        return;
      }
      if (ev.key === '?' && !ev.ctrlKey && !ev.altKey && !ev.metaKey) {
        const active = document.activeElement;
        if (active && (active.tagName === 'SELECT' || active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) {
          return;
        }
        const activelyTyping = activeView === 'typing' && typing && !typing.paused && !typing.finished;
        if (activelyTyping) return;
        ev.preventDefault();
        setShortcutHelpOpen((v) => !v);
        return;
      }
      if (ev.key === 'Backspace' && activeView === 'typing') {
        const active = document.activeElement;
        if (active && (active.tagName === 'SELECT' || active.tagName === 'TEXTAREA')) return;
        if (active && active.tagName === 'INPUT' && active !== typingSinkRef.current) return;
        ev.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, skin, typing, setView, restartSession, toggleSessionPause, setShortcutHelpOpen, handleBackspace, typingSinkRef]);

  return (
    <>
      <input
        ref={typingSinkRef}
        id="typingSink"
        type="text"
        className="typing-sink-input"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="英文输入捕捉框"
        onCompositionStart={() => handleImeComposition(true)}
        onCompositionEnd={(e) => {
          const val = e.data || e.currentTarget.value;
          e.currentTarget.value = '';
          handleImeComposition(false, val);
        }}
        onInput={(e) => {
          const native = e.nativeEvent as InputEvent;
          if (native.isComposing) return;
          const val = e.currentTarget.value;
          if (val) {
            e.currentTarget.value = '';
            handleTextInput(val);
          }
        }}
      />
      {skin === 'stealth' ? <StealthShell /> : <GameShell />}
    </>
  );
};
