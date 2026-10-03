import {
  AppleOutlined,
  CodeOutlined,
  DesktopOutlined,
} from "@ant-design/icons";
import type { ReactNode } from "react";
import type { Release } from "@/hooks/useReleases";

export type Platform = {
  icon: ReactNode;
  name: string;
  desc: string;
  primary: { label: string; href: string };
  options: { label: string; href: string }[];
};

export type PlatformId = "macos" | "linux" | "windows";

type PlatformMeta = {
  id: PlatformId;
  icon: ReactNode;
  name: string;
  desc: string;
  /** Main archive extension, used for labels (e.g. ".zip", ".tar.gz") */
  ext: string;
  /** Matches the primary downloadable asset for this platform by asset name */
  matchPrimary: (name: string) => boolean;
  /** Optional extra downloads (e.g. Snap / Debian packages) */
  extras?: { label: string; match: (name: string) => boolean }[];
};

export const PLATFORM_META: PlatformMeta[] = [
  {
    id: "macos",
    icon: <AppleOutlined />,
    name: "macOS",
    desc: "Universal binary for Apple Silicon & Intel",
    ext: ".dmg",
    // e.g. portix-macos-v1.0.5-1.0.0.dmg
    matchPrimary: (name) => /portix-macos/i.test(name) && /\.dmg$/i.test(name),
    extras: [
      { label: ".zip (portable)", match: (name) => /portix-macos/i.test(name) && /\.zip$/i.test(name) },
    ],
  },
  {
    id: "linux",
    icon: <CodeOutlined />,
    name: "Linux",
    desc: "AppImage, Debian package, and more",
    ext: ".AppImage",
    // e.g. portix-linux-v1.0.5-1.0.0.AppImage
    matchPrimary: (name) => /portix-linux/i.test(name) && /\.AppImage$/i.test(name),
    extras: [
      // e.g. portix_1.0.0_amd64.deb
      { label: ".deb (Debian/Ubuntu)", match: (name) => /portix.*\.deb$/i.test(name) },
      { label: ".tar.gz (portable)", match: (name) => /portix-linux/i.test(name) && /\.tar\.gz$/i.test(name) },
      // e.g. portix_v1.0.5.snap
      { label: ".snap", match: (name) => /portix.*\.snap$/i.test(name) },
    ],
  },
  {
    id: "windows",
    icon: <DesktopOutlined />,
    name: "Windows",
    desc: "Native build with full feature parity",
    ext: ".exe",
    // e.g. portix-windows-v1.0.5-1.0.0.exe
    matchPrimary: (name) => /portix-windows/i.test(name) && /\.exe$/i.test(name),
    extras: [
      { label: ".zip (portable)", match: (name) => /portix-windows/i.test(name) && /\.zip$/i.test(name) },
    ],
  },
];

const REPO = "chimeramutate/portix";

/** GitHub release tag page for a given version/tag */
function releasePage(tag: string): string {
  return `https://github.com/${REPO}/releases/tag/${tag}`;
}

/** Find the primary download asset URL for a platform from a release.
 * Falls back to any extra format if the primary is missing (e.g. .exe not yet
 * published on stable but .zip is available). */
function findPrimaryUrl(
  release: Release | undefined,
  meta: PlatformMeta,
): string | undefined {
  if (!release) return undefined;
  // Try the declared primary format first
  const primary = release.assets.find((a) => meta.matchPrimary(a.name));
  if (primary) return primary.browser_download_url;
  // Fallback: use the first available extra format
  if (meta.extras) {
    for (const ex of meta.extras) {
      const asset = release.assets.find((a) => ex.match(a.name));
      if (asset) return asset.browser_download_url;
    }
  }
  return undefined;
}

/** Find the SHA256 digest (stripped of the "sha256:" prefix) for a platform's
 * primary asset. Returns empty string when unavailable. */
export function getChecksumFor(
  version: string,
  platformId: PlatformId,
  release?: Release,
): string {
  if (!release) return "";
  const meta = PLATFORM_META.find((m) => m.id === platformId);
  if (!meta) return "";
  const asset = release.assets.find((a) => meta.matchPrimary(a.name));
  if (!asset) return "";
  return (asset.digest ?? "").replace(/^sha256:/i, "");
}

/**
 * Build the platform download cards' links.
 *
 * When a `release` (with real asset data) is provided, the links point directly
 * at the assets' `browser_download_url` so the browser downloads the file
 * immediately instead of bouncing the user to the GitHub release page. When no
 * release is available (still loading / API error), we fall back to linking to
 * the release tag page so the user can still grab the file manually.
 */
export function getPortixPlatforms(
  version: string,
  release?: Release,
): Platform[] {
  return PLATFORM_META.map((meta) => {
    // Resolve actual primary asset (with fallback to extras)
    const primaryAsset = release?.assets.find((a) => meta.matchPrimary(a.name));
    const fallbackAsset = !primaryAsset && meta.extras
      ? meta.extras.reduce<typeof primaryAsset>((found, ex) => {
          if (found) return found;
          return release?.assets.find((a) => ex.match(a.name));
        }, undefined)
      : undefined;
    const resolvedAsset = primaryAsset ?? fallbackAsset;
    const resolvedExt = resolvedAsset
      ? resolvedAsset.name.match(/(\.[a-z0-9]+(?:\.[a-z0-9]+)?)$/i)?.[1] ?? meta.ext
      : meta.ext;

    const primaryHref = resolvedAsset?.browser_download_url ?? releasePage(version);

    const options: { label: string; href: string }[] = [];

    // Main archive as an explicit dropdown option
    if (primaryAsset) {
      options.push({
        label: `${meta.ext} (${version})`,
        href: primaryAsset.browser_download_url,
      });
    }

    // Extra package formats (Snap / Debian) when present
    if (meta.extras) {
      for (const ex of meta.extras) {
        const asset = release?.assets.find((a) => ex.match(a.name));
        if (asset)
          options.push({ label: ex.label, href: asset.browser_download_url });
      }
    }

    // Always expose other common formats the user might care about
    options.push({ label: "View release notes", href: releasePage(version) });

    return {
      icon: meta.icon,
      name: meta.name,
      desc: meta.desc,
      primary: {
        label: `Download ${version} (${resolvedExt})`,
        href: primaryHref,
      },
      options,
    };
  });
}

/**
 * All download-able asset links for a release, grouped per platform.
 * Used to render the "All releases" list (which also includes betas).
 */
export type ReleaseAssetLink = {
  platformId: PlatformId;
  platformName: string;
  label: string;
  href: string;
};

export function getReleaseAssetLinks(release: Release): ReleaseAssetLink[] {
  const links: ReleaseAssetLink[] = [];
  for (const meta of PLATFORM_META) {
    const primary = release.assets.find((a) => meta.matchPrimary(a.name));
    if (primary) {
      links.push({
        platformId: meta.id,
        platformName: meta.name,
        label: meta.ext,
        href: primary.browser_download_url,
      });
    }
    if (meta.extras) {
      for (const ex of meta.extras) {
        const asset = release.assets.find((a) => ex.match(a.name));
        if (asset) {
          links.push({
            platformId: meta.id,
            platformName: meta.name,
            label: ex.label,
            href: asset.browser_download_url,
          });
        }
      }
    }
  }
  return links;
}

/** Best-effort OS of the visitor. Mobile/unknown → null (no desktop build). */
export function detectOS(): PlatformId | null {
  const ua = navigator.userAgent;
  if (/android|iphone|ipad|ipod/i.test(ua)) return null;
  if (/mac/i.test(ua)) return "macos";
  if (/win/i.test(ua)) return "windows";
  if (/linux|x11|cros/i.test(ua)) return "linux";
  return null;
}
