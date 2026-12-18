import type { Meta, StoryObj } from '@storybook/vue3-vite';
import UCard from '@nuxt/ui/components/Card.vue';

const variants = ['outline', 'soft', 'subtle', 'solid'];

// Not in the sidebar: only components on the live site are. Still used by the launch card or the checks.
const meta = {
  tags: ['!dev', '!autodocs'],
  component: UCard,
  args: { title: 'Card title', description: 'Card description', variant: 'outline' },
  argTypes: { variant: { control: 'select', options: variants } },
  render: (args) => ({
    components: { UCard },
    setup: () => ({ args }),
    template: `<UCard v-bind="args" class="max-w-sm">Body<template #footer>Footer</template></UCard>`,
  }),
} satisfies Meta<typeof UCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** React: variant="outline" */
export const Default: Story = {};

const headerOnly: Story['render'] = (args) => ({
  components: { UCard },
  setup: () => ({ args }),
  template: `<UCard v-bind="args" style="width: 320px" />`,
});

/** React: variant="filled" */
export const Soft: Story = {
  args: { variant: 'soft', title: 'Your usual', description: 'Crispy chicken rice bowl, 2 times this week' },
  render: headerOnly,
};
/** Only a title. */
export const TitleOnly: Story = { args: { title: 'Crispy chicken rice bowl', description: undefined }, render: headerOnly };
export const Subtle: Story = { args: { variant: 'subtle' } };
export const Solid: Story = { args: { variant: 'solid' } };

export const Variants: Story = {
  render: () => ({
    components: { UCard },
    setup: () => ({ variants }),
    template: `<div class="grid max-w-2xl grid-cols-2 gap-4"><UCard v-for="v in variants" :key="v" :variant="v" :title="v" description="Card description">Body</UCard></div>`,
  }),
};
