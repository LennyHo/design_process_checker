import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ChangeBadge from './ChangeBadge.vue';

// Not in the sidebar: only components on the live site are. Still used by the launch card or the checks.
const meta = { tags: ['!dev', '!autodocs'], component: ChangeBadge, args: { text: '0%', direction: 'none' } } satisfies Meta<typeof ChangeBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const None: Story = {};
export const Up: Story = { args: { text: '+0.3%', direction: 'up' } };
export const Down: Story = { args: { text: '-0.1%', direction: 'down' } };
