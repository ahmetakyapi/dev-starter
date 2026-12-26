import { useEffect, useRef, useState } from "react";

type PreviewApi = {
  onSetCurrentStory: (selection: { storyId: string; viewMode: "story" }) => Promise<void>;
  onUpdateGlobals: (payload: { globals: Record<string, string> }) => Promise<void>;
};
type PreviewWindow = Window & {
  __STORYBOOK_PREVIEW__?: PreviewApi;
  __STORYBOOK_ADDONS_CHANNEL__?: { on: (event: string, cb: (arg: unknown) => void) => void };
};

const src = (storyId: string, theme: string, palette: string) => `./iframe.html?id=${storyId}&viewMode=story&globals=theme:${theme};palette:${palette}`;

/**
 * One preview document in an iframe, driven from outside. It is loaded once; changing the story,
 * theme or palette goes through the preview inside it, so stepping is quick and nothing flashes white.
 */
export function usePreview({ storyId, theme, palette, onShown, onTheme }: { storyId: string; theme: string; palette: string; onShown?: (storyId: string) => void; /** The visitor pressed the example's own theme button. */ onTheme?: (theme: string) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [initial, setInitial] = useState(() => src(storyId, theme, palette));
  const [shown, setShown] = useState("");
  const [failed, setFailed] = useState(false);
  /** The document has drawn its first story; a ref, because becoming ready must not repeat a switch. */
  const ready = useRef(false);
  const wanted = useRef(storyId);
  const told = useRef(onShown);
  told.current = onShown;
  const themed = useRef(onTheme);
  themed.current = onTheme;

  // The preview inside talks to its parent window, which is a preview too: its "globals updated"
  // (the look it was loaded with) undid a palette chosen here meanwhile. We use its channel directly.
  useEffect(() => {
    const mute = (event: MessageEvent) => {
      if (frame.current && event.source === frame.current.contentWindow) event.stopImmediatePropagation();
    };
    window.addEventListener("message", mute, true);
    return () => window.removeEventListener("message", mute, true);
  }, []);

  useEffect(() => {
    wanted.current = storyId;
    setFailed(false);
    const preview = (frame.current?.contentWindow as PreviewWindow | null)?.__STORYBOOK_PREVIEW__;
    if (preview && ready.current) void preview.onSetCurrentStory({ storyId, viewMode: "story" });
  }, [storyId]);

  useEffect(() => {
    const preview = (frame.current?.contentWindow as PreviewWindow | null)?.__STORYBOOK_PREVIEW__;
    if (preview && ready.current) void preview.onUpdateGlobals({ globals: { theme, palette } });
  }, [theme, palette]);

  /** Call from the iframe's `onLoad`. */
  function connect() {
    const win = frame.current?.contentWindow as PreviewWindow | null;
    if (!win) return;
    const channel = win.__STORYBOOK_ADDONS_CHANNEL__;
    if (!channel) {
      window.setTimeout(connect, 50);
      return;
    }
    const rendered = (id: unknown) => {
      // A step made while the document was still loading: catch up.
      if (id !== wanted.current) void win.__STORYBOOK_PREVIEW__?.onSetCurrentStory({ storyId: wanted.current, viewMode: "story" });
      ready.current = true;
      setShown(String(id));
      told.current?.(String(id));
      // Late is still fine: a slow connection draws after the message and takes it away.
      if (id === wanted.current) setFailed(false);
    };
    // Drawn and played. `storyRendered` comes only after every entrance animation (up to 5 s): the
    // stage stayed covered that long and the entrance played where nobody saw it.
    channel.on("storyRenderPhaseChanged", (event) => {
      const { newPhase, storyId: drawn } = event as { newPhase: string; storyId: string };
      if (newPhase === "completing") rendered(drawn);
    });
    for (const event of ["storyErrored", "storyThrewException", "storyMissing"]) channel.on(event, () => setFailed(true));
    // The example's own theme button turns the catalog too, else the bar above says "Açık" over a dark
    // example. Only after a real press: checks that run in an example press that button as well.
    let pressed = 0;
    win.addEventListener("click", (event) => event.isTrusted && (pressed = Date.now()), true);
    new MutationObserver(() => {
      const now = win.document.documentElement.dataset.theme;
      if (now && Date.now() - pressed < 1000) themed.current?.(now);
    }).observe(win.document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    // ⌘K typed inside the example opens the catalog search, unless the example answers it itself:
    // added on the way down, this listener is the last one on the way up.
    win.addEventListener(
      "keydown",
      ({ key, metaKey, ctrlKey }) => {
        if (key.toLowerCase() !== "k" || !(metaKey || ctrlKey)) return;
        win.addEventListener(
          "keydown",
          (event) => {
            if (event.defaultPrevented) return;
            event.preventDefault();
            document.dispatchEvent(new KeyboardEvent("keydown", { key, metaKey, ctrlKey, bubbles: true, cancelable: true }));
          },
          { once: true },
        );
      },
      true,
    );
    const root = win.document.getElementById("storybook-root");
    if (root?.childElementCount) rendered(new URLSearchParams(win.location.search).get("id"));
  }

  function retry() {
    setFailed(false);
    ready.current = false;
    setShown("");
    setInitial(`${src(storyId, theme, palette)}&r=${Date.now()}`);
  }

  return { frame, src: initial, shown, failed, setFailed, connect, retry };
}
