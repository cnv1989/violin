/** Tiny SVG helpers shared by the reward pictures. */

const NS = 'http://www.w3.org/2000/svg';

/** The one outline colour of the house style. */
export const INK = '#2B2140';

export function svg(tag, attrs = {}, parent = null, text = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}
