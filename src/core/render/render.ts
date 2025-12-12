import { Block, Settings } from "../types";
import { parseMarkdownLite } from "../parse/parser";
import { applyTransforms } from "../transform/transforms";
import { renderBlocks } from "./blocks";
import { composeColumns } from "./columns";
import { wrapText } from "./wrap";

const makeLinkReplacer = (links: string[]) => {
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  return (text: string) =>
    text.replace(regex, (_match, label: string, url: string) => {
      links.push(url);
      const idx = links.length;
      return `${label}[${idx}]`;
    });
};

const renderLinksList = (links: string[], width: number) => {
  if (links.length === 0) return [];
  const lines: string[] = [];
  lines.push("");
  lines.push("Links:");
  links.forEach((link, idx) => {
    const prefix = `[${idx + 1}] `;
    const wrapped = wrapText(`${prefix}${link}`, width, true);
    if (wrapped.length === 0) return;
    lines.push(wrapped[0]);
    for (let i = 1; i < wrapped.length; i += 1) {
      lines.push(wrapped[i].padStart(wrapped[i].length + prefix.length, " "));
    }
  });
  return lines;
};

export async function renderDocument(source: string, settings: Settings): Promise<string> {
  const parsed: Block[] = parseMarkdownLite(source);
  const transformed = applyTransforms(parsed, settings);
  const linkStore: string[] = [];
  const replaceLinks = makeLinkReplacer(linkStore);
  const lines = await renderBlocks(transformed, settings, replaceLinks);
  const allLines = [...lines, ...renderLinksList(linkStore, settings.columnWidth)];
  return composeColumns({
    lines: allLines,
    columns: settings.columns,
    columnWidth: settings.columnWidth,
    gutter: settings.gutter,
    pageHeight: settings.pageHeight,
  });
}
