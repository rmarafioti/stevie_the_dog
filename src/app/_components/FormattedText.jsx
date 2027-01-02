// One paragraph's text with its formatting, built as React elements and never as raw HTML, so
// <, > and & in the text show as typed. Each run of lines is a <p> that keeps its line breaks,
// and each bulleted list a <ul> beside it, since a <ul> can't sit inside a <p>.
import { parseParagraph } from "../_lib/parseParagraph";

// Only an https:// link is built, and it opens in a new tab; any other shows its characters
// as typed.
function renderLink(segment, key) {
  if (!segment.url.startsWith("https://"))
    return `[${segment.text}](${segment.url})`;
  return (
    <a key={key} href={segment.url} target="_blank" rel="noopener noreferrer">
      {segment.text}
    </a>
  );
}

// Segments are in text order and never reorder, so the index is a stable key.
function renderSegments(segments) {
  return segments.map((segment, index) => {
    if (segment.type === "text") return segment.text;
    if (segment.type === "link") return renderLink(segment, index);
    const children = renderSegments(segment.children);
    if (segment.type === "bold") return <b key={index}>{children}</b>;
    if (segment.type === "italic") return <i key={index}>{children}</i>;
    return (
      <b key={index}>
        <i>{children}</i>
      </b>
    );
  });
}

// className styles every <p> and <ul> of the paragraph, as the site's CSS needs.
export default function FormattedText({ text, className }) {
  return parseParagraph(text).map((block, index) => {
    if (block.type === "list") {
      return (
        <ul key={index} className={className}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderSegments(item)}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={index} className={className} style={{ whiteSpace: "pre-line" }}>
        {renderSegments(block.segments)}
      </p>
    );
  });
}
