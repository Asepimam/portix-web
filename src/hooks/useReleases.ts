import { useEffect, useState } from "react";

export type Asset = {
  name: string;
  size: number;
  browser_download_url: string;
  /** GitHub-computed SHA256 digest, e.g. "sha256:abcd1234..." (may be absent) */
  digest?: string;
};

export type Release = {
  id: number;
  tag_name: string;
  name: string;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  assets: Asset[];
};

export type UseReleasesResult = {
  /** All published releases, newest first (includes stable + prereleases/beta) */
  releases: Release[];
  /** The latest stable (non-prerelease) release */
  latestStable: Release | null;
  /** Tag name of the latest stable release (e.g. "v1.0.1") */
  version: string;
  loading: boolean;
  error: Error | null;
};

const PORTIX_REPO = "chimeramutate/portix";

const GITHUB_API = "https://api.github.com";

/** Fetch every release (stable + prereleases) for the given repo. */
export function useReleases(repo: string = PORTIX_REPO): UseReleasesResult {
  const [releases, setReleases] = useState<Release[]>([]);
  const [latestStable, setLatestStable] = useState<Release | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchReleases = async () => {
      try {
        setLoading(true);
        setError(null);

        // `/releases` returns ALL releases, including prereleases (betas).
        // `/releases/latest` would exclude prereleases — that's why betas were
        // never shown before.
        const response = await fetch(
          `${GITHUB_API}/repos/${repo}/releases?per_page=30`,
          {
            headers: {
              Accept: "application/vnd.github.v3+json",
              "User-Agent": "portix-web",
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch releases: ${response.status} ${response.statusText}`,
          );
        }

        const data: Release[] = await response.json();
        // Exclude drafts but keep both stable and prerelease (beta) releases.
        const published = data.filter((r) => !r.draft);

        if (!cancelled) {
          setReleases(published);
          // The latest stable release is the first non-prerelease entry.
          const stable =
            published.find((r) => !r.prerelease) ?? published[0] ?? null;
          setLatestStable(stable);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err : new Error("Unknown error occurred"),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchReleases();
    return () => {
      cancelled = true;
    };
  }, [repo]);

  return {
    releases,
    latestStable,
    version: latestStable?.tag_name ?? "v1.0.0",
    loading,
    error,
  };
}
