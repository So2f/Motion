/** Case and accent insensitive, so "hermes" finds "Hermès". Free of dependencies for the public pages. */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
