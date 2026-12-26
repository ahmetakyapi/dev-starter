import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { exampleStory } from "./_story";
import { Examples } from "./Examples";

const meta = {
  title: "Uygulama Ekranları",
  id: "screens",
  component: Examples,
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta<typeof Examples>;

export default meta;

export const Overview: StoryObj<typeof meta> = { name: "Uygulama Ekranları", ...exampleStory("screen") };
