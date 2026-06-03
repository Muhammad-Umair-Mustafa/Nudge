import { useEffect } from 'react';

type ShortcutMap = Record<string, () => void>;

/**
 * Global keyboard shortcut handler.
 * Keys are in the format: 'ctrl+k', 'ctrl+f', 'n', 'escape'
 */
export function useKeyboard(shortcuts: ShortcutMap, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      // Don't fire shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      const parts: string[] = [];
      if (e.ctrlKey || e.metaKey) parts.push('ctrl');
      if (e.shiftKey) parts.push('shift');
      if (e.altKey) parts.push('alt');
      parts.push(e.key.toLowerCase());
      const key = parts.join('+');

      // Allow ctrl+* and escape even in inputs
      const isGlobal = e.ctrlKey || e.metaKey || e.key === 'Escape';

      if (isInput && !isGlobal) return;

      const handler = shortcuts[key];
      if (handler) {
        e.preventDefault();
        handler();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts, enabled]);
}
