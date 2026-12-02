import { useEffect } from 'react';

/** Set the browser tab title for the current screen. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · ADAPTIQ`;
  }, [title]);
}
