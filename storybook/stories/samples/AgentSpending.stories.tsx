import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { AjanHarcamalariPage } from "./_agent";

const meta = {
  title: "Ekranlar/Ajan Harcamaları",
  id: "sample-agent-spend",
  component: AjanHarcamalariPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Yapay zeka ajanlarının harcama panosu: ölçüler, canlı karar akışı, dağılım ve onay kuyruğu.\n\nBileşenler: `data-table`, `record-list`, `stat`, `badge`.",
      },
    },
  },
  args: { initialPeriod: "ay" },
  argTypes: { initialPeriod: { control: "inline-radio", options: ["gun", "hafta", "ay"] } },
} satisfies Meta<typeof AjanHarcamalariPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Günaydın/ })).toBeInTheDocument();
    await expect(canvas.getByText(/bu ay ₺84\.420 harcandı/)).toBeInTheDocument();
  },
};


export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Günaydın/ })).toBeInTheDocument();
    await expect(canvas.getByText(/bu ay ₺84\.420 harcandı/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Bugün" }));
    await expect(canvas.getByText(/Bugün 18 ajan çalıştı/)).toBeInTheDocument();
  },
};
