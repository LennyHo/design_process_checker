import { addCollection } from '@iconify/vue';

/** Glyphs from the design system's Icon set, same drawings as the React icons.tsx. Use as "i-ds:help". */
const paths = {
  'arrow-up': 'M12 20V4M6 10L12 4L18 10',
  'arrow-down': 'M12 4V20M18 14L12 20L6 14',
  help: 'M12 2C17.52 2 22 6.48 22 12C22 17.52 17.52 22 12 22C6.48 22 2 17.52 2 12C2 6.48 6.48 2 12 2ZM9 9.5C9 8.12 10.34 7 12 7C13.66 7 15 8.12 15 9.5C15 11.5 13 11.5 12 13M12 17H12.01',
};

addCollection({
  prefix: 'ds',
  width: 24,
  height: 24,
  icons: Object.fromEntries(Object.entries(paths).map(([name, d]) => [
    name,
    { body: `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` },
  ])),
});
