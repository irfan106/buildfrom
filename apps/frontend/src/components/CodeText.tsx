import { Fragment } from "react";

/** Plain text where words in `backticks` are set as code. */
export function CodeText({ text }: { text: string }) {
  // split() with a group puts every match at an odd index
  return text.split(/`([^`\n]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>));
}
