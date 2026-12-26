import { OWN_PALETTE } from "./palettes";
import type { ReactRenderer } from "@storybook/nextjs-vite";
import type { ArgsStoryFn, PlayFunctionContext } from "storybook/internal/types";
import { useGlobals } from "storybook/preview-api";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { EXAMPLES, KINDS, type ExampleKind } from "./catalog";
import { Examples } from "./Examples";
import { addressWindow, QUERY_KEYS } from "./query";

type Args = { kind: ExampleKind; theme: string; palette: string };

const render: ArgsStoryFn<ReactRenderer, Args> = function Render(args, { globals }) {
  const [, updateGlobals] = useGlobals();
  return <Examples {...args} theme={globals.theme === "dark" || globals.theme === "Koyu" ? "dark" : "light"} palette={String(globals.palette ?? OWN_PALETTE)} onTheme={(theme) => updateGlobals({ theme })} />;
};

/** Visitors open these pages with an address; only the test runner may walk through them. */
const testing = () => addressWindow() === window && !new URLSearchParams(window.location.search).has("id") ;

/** Gallery → stage → next example → install tab → back, for one kind. */
const play = async ({ canvasElement, args }: PlayFunctionContext<ReactRenderer, Args>) => {
  if (!testing()) return;
  const canvas = within(canvasElement);
  const list = EXAMPLES.filter((e) => e.kind === args.kind);
  await expect(canvas.getByRole("heading", { level: 1, name: KINDS[args.kind].title })).toBeVisible();
  await userEvent.click(canvas.getByRole("button", { name: new RegExp(`^${list[0].name}`) }));
  await expect(await canvas.findByRole("heading", { level: 1, name: list[0].name })).toBeVisible();
  await expect(new URLSearchParams(window.location.search).get("example")).toBe(list[0].id);
  await userEvent.keyboard("{ArrowRight}");
  await expect(await canvas.findByRole("heading", { level: 1, name: list[1].name })).toBeVisible();
  // The chosen view survives the step.
  await userEvent.click(canvas.getByRole("radio", { name: /Tablet/ }));
  await userEvent.click(canvas.getByRole("button", { name: "Önceki Örnek" }));
  await expect(canvas.getByRole("radio", { name: /Tablet/ })).toBeChecked();
  await expect(canvas.getByTitle(`${list[0].name}, Tablet Önizlemesi`)).toBeInTheDocument();
  await userEvent.click(canvas.getByRole("button", { name: `${KINDS[args.kind].title} Listesine Dön` }));
  await waitFor(() => expect(canvas.getByRole("heading", { level: 1, name: KINDS[args.kind].title })).toBeVisible());
  await expect(QUERY_KEYS.filter((key) => new URLSearchParams(window.location.search).has(key))).toEqual([]);
};

export const exampleStory = (kind: ExampleKind) => ({ args: { kind, theme: "light", palette: OWN_PALETTE }, render, play });
