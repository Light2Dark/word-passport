/** OED entry key from a source URL: ".../dictionary/hamma_n?tl=true#..." -> "hamma_n". */
export function oedEntryKey(url: string): string | null {
  try {
    const pathname = new URL(url).pathname.replace(/\/+$/, "");
    const key = pathname.slice(pathname.lastIndexOf("/") + 1);
    return pathname.includes("/dictionary/") && key.length > 0 ? key : null;
  } catch {
    return null;
  }
}
