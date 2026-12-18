import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn } from 'storybook/test';
import LoginButton from './LoginButton.vue';

const meta = { component: LoginButton, args: { label: 'Log In' } } satisfies Meta<typeof LoginButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The button grows with its text. It is never narrower than 120px. */
export const LongLabel: Story = { args: { label: 'Continue with your email' } };

const onClick = fn();
/** Checks that a click reaches the page. */
export const Click: Story = {
  render: (args) => ({ components: { LoginButton }, setup: () => ({ args, onClick }), template: '<LoginButton v-bind="args" @click="onClick" />' }),
  play: async ({ canvas, userEvent }) => {
    onClick.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Log In' }));
    await expect(onClick).toHaveBeenCalledOnce();
  },
};
