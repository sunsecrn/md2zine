import figlet from "figlet";
import Standard from "figlet/importable-fonts/Standard";
import Doom from "figlet/importable-fonts/Doom";
import Slant from "figlet/importable-fonts/Slant";
import Big from "figlet/importable-fonts/Big";
import Banner from "figlet/importable-fonts/Banner";
import Bloody from "figlet/importable-fonts/Bloody";
import Bubble from "figlet/importable-fonts/Bubble";
import Cyberlarge from "figlet/importable-fonts/Cyberlarge";
import PatorjkHex from "figlet/importable-fonts/Patorjk-HeX";
import Univers from "figlet/importable-fonts/Univers";
import Poison from "figlet/importable-fonts/Poison";

export const simpleFonts = [
  "Bracket",
  "Bracket-Center",
  "Paren",
  "Paren-Center",
  "Bars",
  "Bars-Center",
  "Underline",
  "Underline-Center",
  "Equals",
  "Equals-Center",
] as const;

const loaded = new Set<string>();

export const bundledFonts: Record<string, string> = {
  Standard,
  Doom,
  Slant,
  Big,
  Banner,
  Bloody,
  Bubble,
  Cyberlarge,
  "Patorjk-HeX": PatorjkHex,
  Univers,
  Poison,
};

export const fontOptions = [...simpleFonts, ...Object.keys(bundledFonts)];

const normalizeFontName = (name?: string) => {
  if (!name) return "Standard";
  const match = Object.keys(bundledFonts).find(
    (font) => font.toLowerCase() === name.toLowerCase(),
  );
  return match ?? name;
};

export async function ensureFigletFont(requested?: string): Promise<string> {
  const fontName = normalizeFontName(requested);
  if (loaded.has(fontName)) return fontName;

  // Load bundled importable fonts first
  const definition = bundledFonts[fontName];
  if (definition) {
    figlet.parseFont(fontName, definition);
    loaded.add(fontName);
    return fontName;
  }

  // Attempt to load from figlet's packaged fonts by name
  const loadedFromFs = await new Promise<string | null>((resolve) => {
    figlet.loadFont(fontName, (err, _font) => {
      if (err) resolve(null);
      else resolve(fontName);
    });
  });
  if (loadedFromFs) {
    loaded.add(fontName);
    return fontName;
  }

  return "Standard";
}
