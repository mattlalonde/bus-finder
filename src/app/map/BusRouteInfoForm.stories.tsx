import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BusRouteInfoForm } from "./BusRouteInfoForm";
import { fn } from "storybook/test";

const meta: Meta<typeof BusRouteInfoForm> = {
  component: BusRouteInfoForm,
  decorators: [
    (Story) => (
      <div className="container mx-auto flex-1">
        <Story />
      </div>
    ),
  ],
  args: { onSubmit: fn() },
};

export default meta;

type Story = StoryObj<typeof BusRouteInfoForm>;

export const Form: Story = {};
