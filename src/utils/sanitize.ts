const ALLOWED_TAGS = new Set([
  'b', 'i', 'u', 'strong', 'em', 'br', 'a', 'p', 'span',
  'ul', 'ol', 'li', 'h1', 'h2', 'h3',
]);

const ALLOWED_ATTRS = new Set(['href', 'target', 'style']);

export function sanitizeHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  sanitizeNode(doc.body);
  return doc.body.innerHTML;
}

function sanitizeNode(node: Node): void {
  const toRemove: Node[] = [];
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.ELEMENT_NODE) {
      const el = child as Element;
      if (!ALLOWED_TAGS.has(el.tagName.toLowerCase())) {
        toRemove.push(child);
        return;
      }
      for (const attr of Array.from(el.attributes)) {
        if (!ALLOWED_ATTRS.has(attr.name.toLowerCase())) {
          el.removeAttribute(attr.name);
        }
      }
      if (el.tagName === 'A') {
        el.setAttribute('target', '_blank');
      }
      sanitizeNode(child);
    }
  });
  for (const n of toRemove) {
    while (n.firstChild) node.insertBefore(n.firstChild, n);
    node.removeChild(n);
  }
}
