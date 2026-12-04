import { Children, isValidElement } from "react";

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[*_`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Plain text of a React children tree (for heading ids). */
export function textOf(children) {
  let out = "";
  Children.forEach(children, (c) => {
    if (typeof c === "string" || typeof c === "number") out += c;
    else if (isValidElement(c)) out += textOf(c.props.children);
  });
  return out;
}
