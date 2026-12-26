import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { exampleStory } from "./_story";
import { Examples } from "./Examples";

const meta = {
  title: "Örnek Projeler",
  id: "projects",
  component: Examples,
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta<typeof Examples>;

export default meta;

export const Overview: StoryObj<typeof meta> = { name: "Örnek Projeler", ...exampleStory("project") };
