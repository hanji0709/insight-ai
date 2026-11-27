import { registerIcons } from '../../components/Icon';

registerIcons({
  'landing-grid': (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  'landing-doc': (
    <>
      <path d="M5 4h10l4 4v12H5z" />
      <path d="M9 12h6" />
      <path d="M9 16h4" />
    </>
  ),
  'landing-calendar': (
    <>
      <rect x="4" y="5" width="16" height="15" />
      <path d="M4 10h16" />
      <path d="M9 3v4" />
      <path d="M15 3v4" />
    </>
  ),
});
