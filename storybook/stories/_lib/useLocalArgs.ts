import { useRef, useState } from "react";
import { UPDATE_STORY_ARGS } from "storybook/internal/core-events";
import { addons, useStoryContext } from "storybook/preview-api";

/**
 * Updates story args from inside a story. Controlled components (open/closed,
 * selected value) need the change to stick in three places: the Storybook canvas,
 * the docs page and portable stories in Vitest, so the value is held in React
 * state and mirrored to the controls panel.
 *
 * `useArgs` cannot do the mirroring: once the story has rendered, Storybook drops
 * the story context, so a re-render caused by our own React state threw and
 * replaced the story with an error on the first click. Skipping `useArgs` there
 * is no way out either (Storybook counts its hooks). `useStoryContext` is not
 * counted: the story id is read while the context exists, then the update goes
 * straight to the channel.
 */
export function useLocalArgs<T extends Record<string, unknown>>(args: T) {
  const storyId = useRef<string>(undefined);
  try {
    storyId.current = useStoryContext().id;
  } catch {
    /* React re-render or Vitest: keep the id captured on the first render. */
  }
  const local = useRef<Partial<T>>({});
  const [, rerender] = useState(0);
  // Values sent to Storybook that have not come back as args yet. Args trail behind fast
  // typing, so an echo of an older keystroke must not overwrite the newer local value.
  const pending = useRef<Partial<Record<keyof T, unknown[]>>>({});
  const previous = useRef<T>(args);
  for (const key of Object.keys(local.current) as (keyof T)[]) {
    if (Object.is(args[key], previous.current[key])) continue;
    const echo = pending.current[key]?.indexOf(args[key]) ?? -1;
    if (echo >= 0) pending.current[key]?.splice(0, echo + 1);
    else delete local.current[key]; // edited in the controls panel: it wins
  }
  previous.current = args;
  const merged: T = { ...args, ...local.current };
  const update = (patch: Partial<T>) => {
    local.current = { ...local.current, ...patch };
    for (const key of Object.keys(patch) as (keyof T)[]) (pending.current[key] ??= []).push(patch[key]);
    rerender((n) => n + 1);
    if (storyId.current) addons.getChannel().emit(UPDATE_STORY_ARGS, { storyId: storyId.current, updatedArgs: patch });
  };
  return [merged, update] as const;
}
