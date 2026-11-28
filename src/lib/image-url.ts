export function versionedImageUrl(src: string) {
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || !url.hostname.toLowerCase().endsWith(".r2.dev")) return "";
    return url.toString();
  } catch {
    return "";
  }
}
