import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn } from 'storybook/test';
import UButton from '@nuxt/ui/components/Button.vue';

const colors = ['primary', 'success', 'info', 'warning', 'error', 'neutral'];
const variants = ['solid', 'outline', 'soft', 'subtle', 'ghost', 'link'];
const sizes = ['sm', 'md', 'lg'];

// Not in the sidebar: only components on the live site are. Still used by the launch card or the checks.
const meta = {
  tags: ['!dev', '!autodocs'],
  component: UButton,
  args: { label: 'Compare projects', color: 'primary', variant: 'solid', size: 'md', loading: false, disabled: false, onClick: fn() },
  argTypes: {
    color: { control: 'select', options: colors },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
} satisfies Meta<typeof UButton>;
export default meta;
type Story = StoryObj<typeof meta>;

/** React: variant="primary". Change the controls to see each option. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Compare projects' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** React: variant="secondary" */
export const Secondary: Story = { args: { color: 'neutral', variant: 'outline' } };
/** React: variant="danger" */
export const Danger: Story = { args: { color: 'error' } };
export const Outline: Story = { args: { variant: 'outline' } };
export const Soft: Story = { args: { variant: 'soft' } };
export const Subtle: Story = { args: { variant: 'subtle' } };
/** React: variant="ghost" */
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Link: Story = { args: { variant: 'link' } };

/** A loading button can't be pressed. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas }) => { await expect(canvas.getByRole('button')).toBeDisabled(); },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => { await expect(canvas.getByRole('button')).toBeDisabled(); },
};

/** Every color and variant. */
export const ColorsAndVariants: Story = {
  render: () => ({
    components: { UButton },
    setup: () => ({ colors, variants }),
    template: `<div class="space-y-3"><div v-for="v in variants" :key="v" class="flex flex-wrap items-center gap-2">
      <span class="w-16 text-sm text-muted">{{ v }}</span><UButton v-for="c in colors" :key="c" :color="c" :variant="v" :label="c" /></div></div>`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { UButton },
    setup: () => ({ sizes }),
    template: `<div class="flex items-center gap-3"><UButton v-for="s in sizes" :key="s" :size="s" :label="s" /></div>`,
  }),
};
