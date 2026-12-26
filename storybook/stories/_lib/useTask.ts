import { useEffect, useRef, useState } from "react";

/** The slow action of an example: `busy` holds its key for a moment, then `done` runs. */
export function useTask(ms = 900) {
  const [busy, setBusy] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const running = useRef<string | null>(null);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      running.current = null;
    },
    [],
  );
  /** Pressing the same action again while it runs does nothing; another action takes over. */
  function run(key: string, done: () => void) {
    if (running.current === key) return;
    window.clearTimeout(timer.current);
    running.current = key;
    setBusy(key);
    timer.current = window.setTimeout(() => {
      running.current = null;
      setBusy(null);
      done();
    }, ms);
  }
  return { busy, run };
}
