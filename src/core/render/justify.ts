export function justifyLine(line: string, width: number): string {
  const trimmed = line.trim();
  if (trimmed.length === 0) return "".padEnd(width, " ");
  if (trimmed.length >= width) return trimmed;

  const words = trimmed.split(" ");
  if (words.length === 1) return trimmed;

  const gaps = words.length - 1;
  const baseLength = words.reduce((acc, word) => acc + word.length, 0);
  const spacesNeeded = width - baseLength;

  if (spacesNeeded <= gaps) {
    return words.join(" ");
  }

  const slots = new Array(gaps).fill(1);
  for (let i = 0; i < spacesNeeded - gaps; i += 1) {
    slots[i % gaps] += 1;
  }

  let result = words[0];
  for (let i = 0; i < gaps; i += 1) {
    result += " ".repeat(slots[i]) + words[i + 1];
  }

  return result;
}
