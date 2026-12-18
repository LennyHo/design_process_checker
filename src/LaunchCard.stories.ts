import type { Meta, StoryObj } from '@storybook/vue3-vite';
import LaunchCard from './LaunchCard.vue';

const photo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 296 160"><rect width="296" height="160" fill="#9db7d1"/><path d="M0 118h296v42H0z" fill="#5f7f6a"/><path d="M60 40h44v90H60zM116 24h52v106h-52z" fill="#e8e4dc"/><path d="M184 62h60v68h-60z" fill="#cfd6dc"/></svg>',
)}`;

const meta = {
  component: LaunchCard,
  decorators: [() => ({ template: '<div style="width: 298px"><story /></div>' })],
  args: {
    href: '#',
    photo,
    isNew: true,
    tags: ['Leasehold 99 Years', 'Under Construction', 'Oct 2026', 'Est. 2029'],
    name: 'Lucerne Grand',
    address: 'Lucerne Grand, 30 Lakeside Drive • D22 • Jurong West • Taman Jurong',
    saleValue: 'S$2,480 PSF',
    saleChange: { text: '-0%', direction: 'down' },
    rentValue: 'S$5.9 PSF',
    rentChange: { text: '0%', direction: 'none' },
    sales: { sold: 439, available: 131 },
    transactions: 13,
    averageTransacted: 'S$2,470 PSF',
  },
} satisfies Meta<typeof LaunchCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Same content as the live card, built from Nuxt UI parts with the design system's tokens. */
export const Default: Story = {};

/** Seen live: price going up, and most homes still available. */
export const PriceUp: Story = {
  args: {
    tags: ['Leasehold 99 Years', 'Under Construction', 'Sep 2026', 'Est. 2030'],
    name: 'Amberwood At Holland',
    address: 'Amberwood At Holland, 30 Holland Link • D10 • Bukit Timah • Holland Road',
    saleValue: 'S$2,930 PSF',
    saleChange: { text: '+0%', direction: 'up' },
    rentValue: 'S$6.2 PSF',
    sales: { sold: 37, available: 175 },
    transactions: 1,
    averageTransacted: 'S$2,930 PSF',
  },
};

/** Seen live on a completed project: no sales bar. In a row, every card is as tall as the tallest one, 410px here. */
export const NoSalesData: Story = {
  decorators: [() => ({ template: '<div style="height: 410px"><story /></div>' })],
  args: {
    tags: ['Freehold', 'Completed', 'Oct 2026', '1986'],
    name: 'The Serra Residences',
    address: 'The Serra Residences, 7 Bassein Road • D11 • Novena • Balestier',
    saleValue: 'S$3,290 PSF',
    saleChange: { text: '-0.1%', direction: 'down' },
    rentValue: 'S$4.7 PSF',
    sales: undefined,
    transactions: 3,
    averageTransacted: 'S$3,240 PSF',
  },
};
