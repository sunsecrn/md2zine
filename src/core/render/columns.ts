type ComposeConfig = {
  lines: string[];
  columns: 1 | 2 | 3;
  columnWidth: number;
  gutter: number;
  pageHeight: number;
};

export function composeColumns({
  lines,
  columns,
  columnWidth,
  gutter,
  pageHeight,
}: ComposeConfig): string {
  if (columns === 1) {
    return lines.join("\n");
  }

  const gutterSpaces = " ".repeat(gutter);
  const columnHeight = Math.max(1, pageHeight);
  const pageSize = columnHeight * columns;
  const outputPages: string[] = [];

  for (let start = 0; start < lines.length; start += pageSize) {
    const pageColumns: string[][] = [];
    for (let col = 0; col < columns; col += 1) {
      const colStart = start + col * columnHeight;
      const colEnd = colStart + columnHeight;
      pageColumns.push(lines.slice(colStart, colEnd));
    }

    const pageLines: string[] = [];
    const maxRows = Math.max(...pageColumns.map((c) => c.length));
    const rows = Math.min(maxRows, columnHeight);

    for (let row = 0; row < rows; row += 1) {
      const rowParts = pageColumns.map((colLines) =>
        (colLines[row] ?? "").padEnd(columnWidth, " "),
      );
      pageLines.push(rowParts.join(gutterSpaces));
    }

    outputPages.push(pageLines.join("\n"));
  }

  return outputPages.join("\n");
}
