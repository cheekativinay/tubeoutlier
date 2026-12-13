import { describe, expect, it } from "vitest";
import { parseAllowedImageUrl } from "@/lib/image-proxy";

describe("parseAllowedImageUrl (SSRF protection)", () => {
  it("allows valid HTTPS YouTube thumbnail URLs", () => {
    const ytimg = parseAllowedImageUrl(
      "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg"
    );
    expect(ytimg.ok).toBe(true);

    const avatar = parseAllowedImageUrl(
      "https://yt3.ggpht.com/ytc/AIdro_example=s176-c-k-c0x00ffffff-no-rj"
    );
    expect(avatar.ok).toBe(true);
  });

  it("blocks non-HTTPS schemes", () => {
    expect(parseAllowedImageUrl("http://i.ytimg.com/vi/abc/hqdefault.jpg").ok).toBe(false);
    expect(parseAllowedImageUrl("file:///etc/passwd").ok).toBe(false);
    expect(parseAllowedImageUrl("javascript:alert(1)").ok).toBe(false);
  });

  it("blocks localhost, private IPs, metadata endpoints, and unallowlisted domains", () => {
    expect(parseAllowedImageUrl("https://127.0.0.1/test.jpg").ok).toBe(false);
    expect(parseAllowedImageUrl("https://169.254.169.254/latest/meta-data").ok).toBe(false);
    expect(parseAllowedImageUrl("https://localhost/thumb.jpg").ok).toBe(false);
    expect(parseAllowedImageUrl("https://i.ytimg.com.evil.com/thumb.jpg").ok).toBe(false);
    expect(parseAllowedImageUrl("https://evil.com/thumb.jpg").ok).toBe(false);
  });

  it("blocks embedded credentials and custom ports", () => {
    expect(parseAllowedImageUrl("https://i.ytimg.com@evil.com/thumb.jpg").ok).toBe(false);
    expect(parseAllowedImageUrl("https://i.ytimg.com:8443/vi/abc/hqdefault.jpg").ok).toBe(false);
  });
});
