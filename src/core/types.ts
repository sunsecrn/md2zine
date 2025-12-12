export type Settings = {
  columns: 1 | 2 | 3;
  columnWidth: number;
  gutter: number;
  justify: boolean;
  breakWord: boolean;
  asciiTitle: boolean;
  pageHeight: number;
  ansiColors: boolean;
  h1Font?: string;
  h2Font?: string;
  h3Font?: string;
};

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "quote"; text: string; centered?: boolean }
  | { type: "code"; text: string }
  | { type: "hr" }
  | { type: "list"; items: string[] }
  | { type: "asciiText"; text: string; font?: string; align?: "left" | "center" | "right" };
