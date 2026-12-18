import type { Meta, StoryObj } from '@storybook/vue3-vite';
import UBadge from '@nuxt/ui/components/Badge.vue';

const colors = ['primary', 'success', 'info', 'warning', 'error', 'neutral'];
const variants = ['solid', 'outline', 'soft', 'subtle'];
const sizes = ['sm', 'md'];

// Not in the sidebar: only components on the live site are. Still used by the launch card or the checks.
const meta = {
  tags: ['!dev', '!autodocs'],
  component: UBadge,
  args: { label: 'Vegetarian', color: 'neutral', variant: 'soft', size: 'md' },
  argTypes: {
    color: { control: 'select', options: colors },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
} satisfies Meta<typeof UBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The design system's Neutral badge. Change the controls to see each option. */
export const Default: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };
export const Solid: Story = { args: { variant: 'solid' } };
/** React: variant="success" */
export const Success: Story = { args: { label: 'Open', color: 'success' } };
/** React: variant="warning" */
export const Warning: Story = { args: { label: 'Spicy', color: 'warning' } };
/** React: variant="danger" */
export const ErrorState: Story = { name: 'Error', args: { label: 'Closed', color: 'error' } };
/** React: variant="accent" */
export const Info: Story = { args: { label: 'New', color: 'info' } };
export const Subtle: Story = { args: { variant: 'subtle' } };
export const WithIcon: Story = { args: { label: '+0.3%', color: 'success', icon: 'i-ds:arrow-up' } };

/** Every color and variant. */
export const ColorsAndVariants: Story = {
  render: () => ({
    components: { UBadge },
    setup: () => ({ colors, variants }),
    template: `<div class="space-y-3"><div v-for="v in variants" :key="v" class="flex flex-wrap items-center gap-2">
      <span class="w-16 text-sm text-muted">{{ v }}</span><UBadge v-for="c in colors" :key="c" :color="c" :variant="v" :label="c" /></div></div>`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { UBadge },
    setup: () => ({ sizes }),
    template: `<div class="flex items-center gap-3"><UBadge v-for="s in sizes" :key="s" :size="s" :label="s" icon="i-ds:arrow-down" /></div>`,
  }),
};
