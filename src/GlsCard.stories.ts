import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect } from 'storybook/test';
import GlsCard from './GlsCard.vue';

// A drawing, not the live map.
const map = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 284 160"><rect width="284" height="160" fill="#f2efe0"/><path d="M110 -10L284 130M284 60L150 170" stroke="#fbe08e" stroke-width="16" fill="none"/><path d="M0 86L14 98L4 112L0 110z" fill="#7cc4fa"/><path d="M120 32L194 98L180 116L162 124L92 64L94 56z" fill="#f0d3cd" stroke="#e57373" stroke-width="2"/></svg>',
)}`;

const meta = {
  component: GlsCard,
  decorators: [() => ({ template: '<div style="width: 285px"><story /></div>' })],
  args: {
    href: '#',
    map,
    tags: ['Upcoming', 'Jun 2027', 'Residential with Commercial'],
    name: 'Brickland Close',
    location: 'D22 • Tengah • Brickland',
    siteArea: '23,300 sqm / 250,799 sqft',
    plotRatio: '4',
  },
} satisfies Meta<typeof GlsCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Same content as the live card, built from Nuxt UI parts with the design system's tokens. */
export const Default: Story = {};

/** Seen live while the map is not loaded. The site area is short enough for one line. */
export const MapNotAvailable: Story = {
  args: {
    map: undefined,
    tags: ['Upcoming', 'Mar 2027', 'Residential with Commercial'],
    name: 'Slim Barracks Rise',
    location: 'D05 • Queenstown • One North',
    siteArea: '8,500 sqm / 91,493 sqft',
    plotRatio: '5.5',
  },
};

/** The whole card is one link, and the Tab key reaches it. */
export const KeyboardFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Brickland Close/ })).toHaveFocus();
  },
};
