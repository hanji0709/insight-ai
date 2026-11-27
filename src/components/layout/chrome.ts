import { createContext, useContext, useEffect } from 'react';

export type ChromeOptions = {
  /** Show the standard mobile top bar (logo + search + bell). */
  mobileHeader: boolean;
  /** Show the mobile bottom tab bar. */
  bottomNav: boolean;
};

export const DEFAULT_CHROME: ChromeOptions = { mobileHeader: true, bottomNav: true };

export const ChromeContext = createContext<(o: Partial<ChromeOptions>) => void>(() => {});

/**
 * Call from a page inside AppLayout to hide the standard mobile chrome,
 * e.g. when the mobile design has its own back-button header:
 *   useMobileChrome({ mobileHeader: false });
 */
export function useMobileChrome(options: Partial<ChromeOptions>) {
  const set = useContext(ChromeContext);
  const { mobileHeader, bottomNav } = options;
  useEffect(() => {
    set({ mobileHeader, bottomNav });
    return () => set(DEFAULT_CHROME);
  }, [set, mobileHeader, bottomNav]);
}
