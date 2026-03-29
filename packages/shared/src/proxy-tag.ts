export function buildProxyTag(name: string, category?: string): string {
  if (category) {
    return `<!-- agent-routing name:${name} category:${category} -->`;
  }
  return `<!-- agent-routing name:${name} -->`;
}
