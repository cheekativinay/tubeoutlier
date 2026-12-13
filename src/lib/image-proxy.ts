const ALLOWED_IMAGE_HOSTS = new Set(["i.ytimg.com", "yt3.ggpht.com"]);

export function parseAllowedImageUrl(
  rawUrl: string
): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { ok: false, error: "Provide a valid thumbnail image URL." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Malformed image URL." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Only HTTPS image URLs are allowed." };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: "URLs with embedded credentials are rejected." };
  }

  if (parsed.port !== "") {
    return { ok: false, error: "Custom ports are not allowed." };
  }

  if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
    return {
      ok: false,
      error: "Host is not in the YouTube thumbnail allowlist.",
    };
  }

  return { ok: true, url: parsed };
}
