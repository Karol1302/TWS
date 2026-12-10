const ORPHAN_REGEX = /(^|[\s(\u00A0„"«])([aAiIoOuUwWzZ])[ \t\r\n]+/g;
const SKIP_TAGS = new Set(["CODE", "PRE", "SCRIPT", "STYLE", "TEXTAREA", "INPUT"]);

/**
 * Zamienia spację po polskich jednoliterowych spójnikach i przyimkach (a, i, o, u, w, z)
 * na twardą spację (\u00A0), aby nie zostawały samotnie na końcu wiersza.
 */
export function fixPolishOrphans(text: string): string {
  let result = text;
  let next = result.replace(ORPHAN_REGEX, "$1$2\u00A0");
  while (next !== result) {
    result = next;
    next = result.replace(ORPHAN_REGEX, "$1$2\u00A0");
  }
  return result;
}

/**
 * Bezpiecznie przechodzi po węzłach tekstowych w kontenerze (pomijając code, pre, script, style)
 * i wiąże samotne jednoliterówki twardą spacją.
 */
export function applyPolishOrphans(root: ParentNode | null): void {
  if (!root || typeof document === "undefined") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    if (current instanceof Text && current.nodeValue) {
      const parentTag = current.parentElement?.tagName;
      if (!parentTag || !SKIP_TAGS.has(parentTag)) {
        nodes.push(current);
      }
    }
    current = walker.nextNode();
  }
  for (const node of nodes) {
    const fixed = fixPolishOrphans(node.nodeValue ?? "");
    if (fixed !== node.nodeValue) {
      node.nodeValue = fixed;
    }
  }
}
