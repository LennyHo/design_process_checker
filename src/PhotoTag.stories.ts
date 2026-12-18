import type { Meta, StoryObj } from '@storybook/vue3-vite';
import PhotoTag from './PhotoTag.vue';

// Not in the sidebar: only components on the live site are. Still used by the launch card or the checks.
const meta = { tags: ['!dev', '!autodocs'], component: PhotoTag, args: { label: 'Leasehold 99 Years', variant: 'default' } } satisfies Meta<typeof PhotoTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const New: Story = { args: { label: 'New', variant: 'new' } };
