import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { testOnly } from "../_lib/testOnly";
import { Components, COMPONENT_COUNT } from "./Components";

const meta = {
  title: "Bütün Bileşenler",
  id: "components",
  component: Components,
  parameters: { layout: "fullscreen", controls: { disable: true } },
  args: { theme: "light" },
  render: (_, { globals }) => <Components theme={globals.theme === "dark" || globals.theme === "Koyu" ? "dark" : "light"} palette={String(globals.palette ?? "signature")} />,
} satisfies Meta<typeof Components>;

export default meta;

export const Overview: StoryObj<typeof meta> = {
  name: "Bütün Bileşenler",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(COMPONENT_COUNT);
    await userEvent.type(canvas.getByRole("searchbox", { name: "Bileşen Ara" }), "tarih seç");
    await waitFor(() => expect(canvas.getByRole("link", { name: "Tarih Seçici" })).toBeVisible());
    await waitFor(() => expect(canvas.getAllByRole("listitem").length).toBeLessThan(12));
  }),
};
