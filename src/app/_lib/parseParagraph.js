// A paragraph's text as the blocks FormattedText renders, in order. The rules are in
// docs/cms/posts.md, Paragraph formatting.
// - { type: "lines", segments }: a run of lines with no list item, rendered as one <p>
// - { type: "list", items }: back-to-back list item lines, each item's segments one <li>
// Segments, left to right:
// - { type: "text", text }
// - { type: "link", text, url }
// - { type: "bold" | "italic" | "boldItalic", children }: children are text and link segments
//   only, because a format holds links and nothing else.
// At [ try a link; at *** bold-italic, at ** bold, at a single * italic. If a pattern doesn't
// complete, its first character is plain text and reading moves on one character.

const FORMATS = [
  { type: "boldItalic", marker: "***" },
  { type: "bold", marker: "**" },
  { type: "italic", marker: "*" },
];

// The link starting at the [ at `open`, or null. Link text has no ] and no line break; the URL
// has no whitespace and ends at the first ).
function linkAt(text, open) {
  let close = open + 1;
  while (close < text.length && text[close] !== "]" && text[close] !== "\n")
    close += 1;
  if (text[close] !== "]" || text[close + 1] !== "(") return null;
  const urlStart = close + 2;
  let urlEnd = urlStart;
  while (
    urlEnd < text.length &&
    text[urlEnd] !== ")" &&
    !/\s/.test(text[urlEnd])
  )
    urlEnd += 1;
  if (text[urlEnd] !== ")") return null;
  return {
    segment: {
      type: "link",
      text: text.slice(open + 1, close),
      url: text.slice(urlStart, urlEnd),
    },
    end: urlEnd + 1,
  };
}

// The next `marker` from `from` on the same line, skipping links whole, or -1.
function closerFrom(text, marker, from) {
  let index = from;
  while (index < text.length && text[index] !== "\n") {
    const link = text[index] === "[" ? linkAt(text, index) : null;
    if (link) {
      index = link.end;
      continue;
    }
    if (text.startsWith(marker, index)) return index;
    index += 1;
  }
  return -1;
}

// The text and links between `start` and `end`, as segments.
function linksWithin(text, start, end) {
  const children = [];
  let plain = "";
  let index = start;
  while (index < end) {
    const link = text[index] === "[" ? linkAt(text, index) : null;
    if (link) {
      if (plain) children.push({ type: "text", text: plain });
      plain = "";
      children.push(link.segment);
      index = link.end;
      continue;
    }
    plain += text[index];
    index += 1;
  }
  if (plain) children.push({ type: "text", text: plain });
  return children;
}

// The format opening at the * at `open`, or null. It applies only when the text between the
// markers isn't empty and doesn't start or end with a space, so "5 * 3 * 2" stays as typed.
function formatAt(text, open) {
  const { type, marker } = FORMATS.find((format) =>
    text.startsWith(format.marker, open),
  );
  const innerStart = open + marker.length;
  const close = closerFrom(text, marker, innerStart);
  if (close === -1) return null;
  const inner = text.slice(innerStart, close);
  if (inner === "" || inner.trim() !== inner) return null;
  return {
    segment: { type, children: linksWithin(text, innerStart, close) },
    end: close + marker.length,
  };
}

// One run of text with no list in it, as text, link and format segments.
function parseInline(text) {
  const segments = [];
  let plain = "";
  let index = 0;
  while (index < text.length) {
    let found = null;
    if (text[index] === "[") found = linkAt(text, index);
    if (text[index] === "*") found = formatAt(text, index);
    if (!found) {
      plain += text[index];
      index += 1;
      continue;
    }
    if (plain) segments.push({ type: "text", text: plain });
    plain = "";
    segments.push(found.segment);
    index = found.end;
  }
  if (plain) segments.push({ type: "text", text: plain });
  return segments;
}

// A list item is a line starting "- " with text after it; its text is the rest, trimmed.
function listItemText(line) {
  if (!line.startsWith("- ")) return null;
  const itemText = line.slice(2).trim();
  return itemText === "" ? null : itemText;
}

// Blank lines at either end of a run are dropped, since the space between blocks already
// separates them; a run with nothing left is no block.
function linesBlock(lines) {
  const isBlank = (line) => line.trim() === "";
  let start = 0;
  let end = lines.length;
  while (start < end && isBlank(lines[start])) start += 1;
  while (end > start && isBlank(lines[end - 1])) end -= 1;
  if (start === end) return null;
  return {
    type: "lines",
    segments: parseInline(lines.slice(start, end).join("\n")),
  };
}

export function parseParagraph(text) {
  const blocks = [];
  let lines = [];
  let items = [];
  // Each run ends when a line of the other kind starts.
  const endLines = () => {
    const block = linesBlock(lines);
    if (block) blocks.push(block);
    lines = [];
  };
  const endList = () => {
    if (items.length) blocks.push({ type: "list", items });
    items = [];
  };
  for (const line of text.split("\n")) {
    const itemText = listItemText(line);
    if (itemText === null) {
      endList();
      lines.push(line);
      continue;
    }
    endLines();
    items.push(parseInline(itemText));
  }
  endLines();
  endList();
  return blocks;
}
