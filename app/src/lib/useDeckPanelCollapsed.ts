import { useCallback, useState } from 'react';

export const STORAGE_KEY = 'mtg-graph:deck-panel-collapsed';

function read(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function write(value: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'true' : 'false');
  } catch {
    // ignore — private mode etc.
  }
}

export function useDeckPanelCollapsed(): readonly [boolean, (value: boolean) => void] {
  const [collapsed, setCollapsed] = useState<boolean>(read);
  const set = useCallback((value: boolean) => {
    write(value);
    setCollapsed(value);
  }, []);
  return [collapsed, set] as const;
}
