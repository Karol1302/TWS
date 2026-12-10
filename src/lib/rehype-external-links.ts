interface HastNode {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function isHttpUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//iu.test(value.trim());
}

function visit(node: HastNode): void {
  if (node.type === "element" && node.tagName === "a" && node.properties) {
    const href = node.properties.href;
    if (isHttpUrl(href)) {
      node.properties.target = "_blank";
      const existing = node.properties.rel;
      const tokens = Array.isArray(existing)
        ? existing.map(String)
        : typeof existing === "string"
          ? existing.split(/\s+/u).filter(Boolean)
          : [];
      for (const token of ["noopener", "noreferrer"]) {
        if (!tokens.includes(token)) tokens.push(token);
      }
      node.properties.rel = tokens.join(" ");
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) visit(child);
  }
}

export function rehypeExternalLinks() {
  return (tree: HastNode): void => {
    visit(tree);
  };
}
