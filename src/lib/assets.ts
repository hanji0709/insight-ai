/**
 * The app may be served from a sub-path (GitHub Pages: /insight-ai/), so every
 * public asset and in-app absolute URL is built from Vite's BASE_URL.
 */
export const BASE = import.meta.env.BASE_URL; // '/' locally, '/insight-ai/' on Pages

/** Path under /public, e.g. publicUrl('images/x.jpg') → '/insight-ai/images/x.jpg'. */
export const publicUrl = (path: string) => `${BASE}${path.replace(/^\//, '')}`;

/** Absolute URL of an app route, for auth email redirects. */
export const appUrl = (route: string) => `${window.location.origin}${publicUrl(route)}`;

/**
 * Images exported from the design live in /public/images/<blob-id>.jpg.
 * In the design source they appear as `/_blob/<blob-id>`.
 */
export const img = (blobId: string) => publicUrl(`images/${blobId}.jpg`);
