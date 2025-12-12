import figlet from "figlet";
import { ensureFigletFont, simpleFonts } from "./fonts";

const centerLine = (line: string, width: number) => {
  if (line.length >= width) return line.slice(0, width);
  const pad = Math.floor((width - line.length) / 2);
  return " ".repeat(pad) + line;
};

const simpleBanner = (text: string) => {
  const upper = text.toUpperCase();
  const row1 = upper
    .split("")
    .map((ch) => ` ${ch} `)
    .join(" ");
  const row2 = upper
    .split("")
    .map((ch) => `${ch}${ch}${ch}`)
    .join(" ");
  const row3 = row1;
  return [row1, row2, row3];
};

const alignLine = (line: string, width: number, align: "left" | "center" | "right") => {
  if (line.length >= width) return line.slice(0, width);
  if (align === "left") return line;
  if (align === "right") return line.padStart(width, " ");
  return centerLine(line, width);
};

const simpleFontRenderers: Record<
  string,
  (text: string, width: number, align: "left" | "center" | "right") => string[]
> = {
  Bracket: (text, width, align) => {
    const base = `--[ ${text} ]--`;
    return [alignLine(base, width, "left")];
  },
  "Bracket-Center": (text, width) => {
    const base = `--[ ${text} ]--`;
    return [alignLine(base, width, "center")];
  },
  Paren: (text, width, align) => {
    const base = `--( ${text} )--`;
    return [alignLine(base, width, "left")];
  },
  "Paren-Center": (text, width) => {
    const base = `--( ${text} )--`;
    return [alignLine(base, width, "center")];
  },
  Bars: (text, width, align) => {
    const base = `|-=[ ${text} ]=-|`;
    return [alignLine(base, width, "left")];
  },
  "Bars-Center": (text, width) => {
    const base = `|-=[ ${text} ]=-|`;
    return [alignLine(base, width, "center")];
  },
  Underline: (text, width, align) => {
    const line = alignLine(text, width, "left");
    const underline = "-".repeat(Math.min(line.trim().length, width));
    return [line, alignLine(underline, width, "left")];
  },
  "Underline-Center": (text, width) => {
    const line = alignLine(text, width, "center");
    const underline = "-".repeat(Math.min(line.trim().length, width));
    return [line, alignLine(underline, width, "center")];
  },
  Equals: (text, width, align) => {
    const line = alignLine(text, width, "left");
    const underline = "=".repeat(Math.min(line.trim().length, width));
    return [line, alignLine(underline, width, "left")];
  },
  "Equals-Center": (text, width) => {
    const line = alignLine(text, width, "center");
    const underline = "=".repeat(Math.min(line.trim().length, width));
    return [line, alignLine(underline, width, "center")];
  },
};

export async function renderAsciiArtTitle(
  text: string,
  width: number,
  font?: string,
  align: "left" | "center" | "right" = "center",
): Promise<string[]> {
  const normalizedFont = font ? font.trim() : undefined;
  if (normalizedFont && simpleFonts.map((f) => f.toLowerCase()).includes(normalizedFont.toLowerCase())) {
    const key = simpleFonts.find((f) => f.toLowerCase() === normalizedFont.toLowerCase());
    if (key && simpleFontRenderers[key]) {
      return simpleFontRenderers[key](text, width, align);
    }
  }

  try {
    const figletFont = await ensureFigletFont(font);
    const rendered = figlet.textSync(text, {
      font: figletFont,
      horizontalLayout: "default",
      verticalLayout: "default",
      whitespaceBreak: true,
    });
    return rendered
      .split("\n")
      .map((line) => {
        const base = line;
        return alignLine(base, width, align);
      })
      .filter((line) => line.length > 0);
  } catch {
    return simpleBanner(text).map((line) => {
      if (line.length > width) return line.slice(0, width);
      if (align === "left") return line;
      if (align === "right") return line.padStart(width, " ");
      return centerLine(line, width);
    });
  }
}
