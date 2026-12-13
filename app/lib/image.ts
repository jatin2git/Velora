/**
 * next/image only optimizes hosts listed in next.config.ts. Anything else
 * (an image pasted from another site in the admin panel, say) is served
 * as-is instead of throwing.
 */
export function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const { hostname, pathname } = new URL(src);
    return (
      (hostname.endsWith(".supabase.co") &&
        pathname.startsWith("/storage/v1/object/public/")) ||
      hostname === "images.unsplash.com"
    );
  } catch {
    return false;
  }
}
