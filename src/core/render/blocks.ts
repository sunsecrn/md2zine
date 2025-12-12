import { Block, Settings } from "../types";
import { justifyLine } from "./justify";
import { renderAsciiArtTitle } from "./asciiTitle";
import { wrapText } from "./wrap";

const centerLine = (line: string, width: number) => {
  if (line.length >= width) return line.slice(0, width);
  const pad = Math.floor((width - line.length) / 2);
  return " ".repeat(pad) + line;
};

type LinkReplacer = (text: string) => string;

const renderParagraph = (
  text: string,
  width: number,
  settings: Settings,
  replaceLinks: LinkReplacer,
) => {
  const normalized = replaceLinks(text);
  const lines = wrapText(normalized, width, settings.breakWord);
  if (!settings.justify || lines.length <= 1) return lines;

  return lines.map((line, idx) => (idx === lines.length - 1 ? line : justifyLine(line, width)));
};

const renderHeading = async (
  text: string,
  level: 1 | 2 | 3,
  width: number,
  settings: Settings,
  replaceLinks: LinkReplacer,
): Promise<string[]> => {
  const trimmed = replaceLinks(text.trim());
  if (settings.asciiTitle) {
    const font =
      level === 1 ? settings.h1Font : level === 2 ? settings.h2Font : settings.h3Font;
    return renderAsciiArtTitle(trimmed, width, font);
  }
  if (level === 1) {
    return [centerLine(trimmed, width)];
  }
  if (level === 2) {
    return [trimmed.toUpperCase(), "-".repeat(Math.min(trimmed.length, width))];
  }
  return [trimmed];
};

const renderQuote = (
  text: string,
  width: number,
  centered?: boolean,
  settings?: Settings,
  replaceLinks?: LinkReplacer,
) => {
  const quoteWidth = Math.max(1, centered ? width : width - 2);
  const normalized = replaceLinks ? replaceLinks(text) : text;
  const lines = wrapText(normalized, quoteWidth, true);
  if (centered) {
    return lines.map((line) => centerLine(line, width));
  }
  return lines.map((line) => `> ${line}`);
};

const renderCode = (text: string, width: number, breakWord: boolean) => {
  const rawLines = text.split("\n").map((l) => l.replace(/\t/g, "  "));
  const digits = String(Math.max(1, rawLines.length)).length;
  const output: string[] = [];

  for (let i = 0; i < rawLines.length; i += 1) {
    const lineNumber = String(i + 1).padStart(digits, " ");
    const prefix = `${lineNumber} | `;
    const available = Math.max(1, width - prefix.length);
    const line = rawLines[i];

    if (!breakWord || line.length <= available) {
      output.push(prefix + line);
      continue;
    }

    let rest = line;
    while (rest.length > available) {
      output.push(prefix + rest.slice(0, available));
      rest = rest.slice(available);
    }
    if (rest.length > 0) output.push(prefix + rest);
  }

  return output;
};

const renderList = (items: string[], width: number, settings: Settings) => {
  const lines: string[] = [];
  for (const item of items) {
    const wrapped = wrapText(item, Math.max(1, width - 2), settings.breakWord);
    wrapped.forEach((line, idx) => {
      if (idx === 0) {
        lines.push(`- ${line}`);
      } else {
        lines.push(`  ${line}`);
      }
    });
  }
  return lines;
};

export async function renderBlocks(
  blocks: Block[],
  settings: Settings,
  replaceLinks: LinkReplacer,
): Promise<string[]> {
  const lines: string[] = [];
  const width = settings.columnWidth;

  for (const block of blocks) {
    switch (block.type) {
      case "paragraph":
        lines.push(...renderParagraph(block.text, width, settings, replaceLinks));
        lines.push("");
        break;
      case "heading":
        lines.push(...(await renderHeading(block.text, block.level, width, settings, replaceLinks)));
        lines.push("");
        break;
      case "quote":
        lines.push(...renderQuote(block.text, width, block.centered, settings, replaceLinks));
        lines.push("");
        break;
      case "code":
        lines.push(...renderCode(block.text, width, settings.breakWord));
        lines.push("");
        break;
      case "hr":
        lines.push("-".repeat(width));
        lines.push("");
        break;
      case "list":
        lines.push(...renderList(block.items.map(replaceLinks), width, settings));
        lines.push("");
        break;
      case "asciiText":
        lines.push(...(await renderAsciiArtTitle(replaceLinks(block.text), width, block.font, block.align)));
        lines.push("");
        break;
      default:
        break;
    }
  }

  return lines;
}
