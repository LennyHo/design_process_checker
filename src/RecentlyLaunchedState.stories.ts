import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { useArgs } from "storybook/preview-api";
import RecentlyLaunchedState from "./RecentlyLaunchedState.vue";

const meta = {
  title: "Sections/Recently Launched State",
  component: RecentlyLaunchedState,
  args: { state: "loading" },
  argTypes: { state: { control: "radio", options: ["loading", "error"] } },
  parameters: {
    docs: {
      description: {
        component:
          "Simulated section states. Retry returns to loading; no request is made.",
      },
    },
  },
} satisfies Meta<typeof RecentlyLaunchedState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = {
  render: (args: { state: "loading" | "error" }) => {
    const [, updateArgs] = useArgs();
    return {
      components: { RecentlyLaunchedState },
      setup: () => ({ args, retry: () => updateArgs({ state: "loading" }) }),
      template: `<RecentlyLaunchedState :state="args.state" @retry="retry" />`,
    };
  },
};
