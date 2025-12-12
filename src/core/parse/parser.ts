import { Block } from "../types";

const isBlank = (line: string) => line.trim().length === 0;

const stripQuote = (line: string) => line.replace(/^>\s?/, "");

const parseAsciiParams = (inline: string) => {
  const tokens = inline.split(/\s+/).filter(Boolean);
  let font: string | undefined;
  let align: "left" | "center" | "right" | undefined;
  const textParts: string[] = [];

  for (const token of tokens) {
    const [key, value] = token.split("=");
    if (value) {
      if (key.toLowerCase() === "font") font = value;
      if (key.toLowerCase() === "align" && (value === "left" || value === "center" || value === "right")) {
        align = value;
      }
    } else {
      textParts.push(token);
    }
  }

  return { font, align, text: textParts.join(" ").trim() };
};

export function parseMarkdownLite(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];

  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (isBlank(raw)) {
      i += 1;
      continue;
    }

    // Code block ``` ```
    if (trimmed.startsWith("```")) {
      i += 1;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith("```")) {
        i += 1;
      }
      blocks.push({ type: "code", text: codeLines.join("\n") });
      continue;
    }

    // Centered quote
    if (trimmed.toLowerCase().startsWith(":::center-quote")) {
      i += 1;
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== ":::") {
        quoteLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim() === ":::") {
        i += 1;
      }
      blocks.push({ type: "quote", text: quoteLines.join("\n"), centered: true });
      continue;
    }

    // Explicit ASCII text
    if (trimmed.toLowerCase().startsWith(":::ascii-text")) {
      const inline = trimmed.replace(/^:::ascii-text/i, "").trim();
      if (inline.length > 0) {
        const parsed = parseAsciiParams(inline);
        blocks.push({
          type: "asciiText",
          text: parsed.text || inline,
          font: parsed.font,
          align: parsed.align,
        });
        i += 1;
        continue;
      }
      i += 1;
      const titleLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== ":::") {
        titleLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim() === ":::") {
        i += 1;
      }
      const combined = titleLines.join(" ").trim();
      const parsedBlock = parseAsciiParams(combined);
      blocks.push({
        type: "asciiText",
        text: parsedBlock.text || combined,
        font: parsedBlock.font,
        align: parsedBlock.align,
      });
      continue;
    }

    // Heading
    const headingMatch = raw.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      const text = headingMatch[2].trim();
      blocks.push({ type: "heading", level, text });
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^-{3,}\s*$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    // Quote block
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(stripQuote(lines[i]));
        i += 1;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ").trim() });
      continue;
    }

    // List
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const content = lines[i].replace(/^[-*]\s+/, "");
        items.push(content);
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    // Paragraph (default)
    const paragraphLines: string[] = [raw];
    i += 1;
    while (i < lines.length) {
      const peek = lines[i];
      if (isBlank(peek)) {
        break;
      }
      if (
        peek.trim().startsWith("```") ||
        /^#{1,3}\s+/.test(peek) ||
        /^[-*]\s+/.test(peek.trim()) ||
        peek.trim().startsWith(">") ||
        peek.trim().toLowerCase().startsWith(":::center-quote") ||
        peek.trim().toLowerCase().startsWith(":::ascii-text") ||
        /^-{3,}\s*$/.test(peek.trim())
      ) {
        break;
      }
      paragraphLines.push(peek);
      i += 1;
    }
    blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
  }

  return blocks;
}
