export function getMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;

  // Handles local blob file uploads and already absolute HTTP URLs
  if (path.startsWith("blob:") || path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // Prepends base API domain for relative paths (e.g., /media/passports/...)
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}