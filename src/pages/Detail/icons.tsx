import { registerIcons } from '../../components/Icon';

registerIcons({
  bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
  share: (
    <>
      <path d="M12 3v12" />
      <path d="M7 8l5-5 5 5" />
      <path d="M5 13v7h14v-7" />
    </>
  ),
  'detail-pause': (
    <>
      <path d="M8 5v14" />
      <path d="M16 5v14" />
    </>
  ),
  note: (
    <>
      <path d="M5 4h10l4 4v12H5z" />
      <path d="M9 12h6" />
      <path d="M9 16h4" />
    </>
  ),
});
