import { create } from "zustand";
import { Settings } from "../core/types";

const SETTINGS_KEY = "md2zine.settings";
const SOURCE_KEY = "md2zine.source";

const isClient = typeof window !== "undefined";

const defaultSettings: Settings = {
  columns: 1 as const,
  columnWidth: 40,
  gutter: 4,
  justify: true,
  breakWord: true,
  asciiTitle: true,
  pageHeight: 60,
  ansiColors: false,
  h1Font: "Big",
  h2Font: "Underline-Center",
  h3Font: "Equals-Center",
};

const defaultSource = `# md2zine

:::center-quote
Zines fit in your hand but carry whole universes.
:::

## Why?
Write with markdown-lite, view in ASCII, export .txt, and print. Wrap, justify, and columns tuned for terminal 80.

---

## Features
- Headings auto ASCII (toggle)
- Quotes and centered quotes
- Lists and horizontal rules
- Wrap + justify for text blocks
- Exports exactly what the preview shows
- Links get numbered inline and listed at the end: [md2zine repo](https://github.com/sunsec/md2zine) and [figlet fonts](https://www.npmjs.com/package/figlet?activeTab=readme)

## Code
\`\`\`
wrapText(text, width, breakWord)
justifyLine(line, width)
renderDocument(source, settings)
\`\`\`

## ASCII samples

:::ascii-text font=Doom align=center md2zine

:::ascii-text font=Slant align=left ascii art rocks

:::ascii-text font=Big align=right terminal vibes

- Available fonts:
  - Standard
  - Doom
  - Slant
  - Big
  - Banner
  - Bloody
  - Bubble
  - Cyberlarge
  - Patorjk-HeX
  - Univers
- More fonts: https://www.npmjs.com/package/figlet?activeTab=readme
`;

type DocState = {
  source: string;
  settings: Settings;
  setSource: (source: string) => void;
  updateSettings: (partial: Partial<Settings>) => void;
  resetAll: () => void;
};

const load = <T,>(key: string, fallback: T): T => {
  if (!isClient) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const persist = (key: string, value: unknown) => {
  if (!isClient) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore persistence errors
  }
};

export const useDocStore = create<DocState>((set, get) => {
  const persisted = load(SETTINGS_KEY, defaultSettings);
  const safeSettings: Settings = { ...defaultSettings, ...persisted, columns: 1 as const };

  return {
    source: load(SOURCE_KEY, defaultSource),
    settings: safeSettings,
    setSource: (source: string) => {
      set({ source });
      persist(SOURCE_KEY, source);
    },
    updateSettings: (partial: Partial<Settings>) => {
      const next: Settings = { ...get().settings, ...partial, columns: 1 as const };
      set({ settings: next });
      persist(SETTINGS_KEY, next);
    },
    resetAll: () => {
      set({ source: defaultSource, settings: { ...defaultSettings } });
      persist(SOURCE_KEY, defaultSource);
      persist(SETTINGS_KEY, defaultSettings);
    },
  };
});
