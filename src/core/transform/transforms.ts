import { Block, Settings } from "../types";

const normalizeText = (text: string) => text.replace(/\s+/g, " ").trim();

export function applyTransforms(blocks: Block[], settings: Settings): Block[] {
  return blocks.map((block) => {
    if (block.type === "paragraph" || block.type === "heading" || block.type === "quote") {
      return { ...block, text: normalizeText(block.text) };
    }

    if (block.type === "list") {
      return { ...block, items: block.items.map(normalizeText) };
    }

    return block;
  });
}
