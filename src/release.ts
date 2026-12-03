// Downloads come straight from the latest GitHub release of portix-desktop.

export const REPO = 'chimeramutate/portix-desktop';
export const RELEASES_URL = `https://github.com/${REPO}/releases`;

export type Asset = { name: string; size: number; browser_download_url: string };
export type Release = { tag_name: string; html_url: string; assets: Asset[] };

export type Os = 'macos' | 'windows' | 'linux';

export type Package = {
  os: Os;
  system: string;
  detail: string;
  match: (name: string) => boolean;
};

/** One row per file CI attaches to a release, in the order they are shown. */
export const PACKAGES: Package[] = [
  { os: 'macos', system: 'macOS', detail: 'Apple silicon and Intel, macOS 12+', match: (n) => n.endsWith('.dmg') },
  { os: 'windows', system: 'Windows', detail: 'Windows 10 and 11, x64', match: (n) => n.endsWith('-setup.exe') },
  { os: 'linux', system: 'Ubuntu, Debian', detail: '.deb, x86_64', match: (n) => n.endsWith('_amd64.deb') },
  { os: 'linux', system: 'Ubuntu, Debian', detail: '.deb, ARM64', match: (n) => n.endsWith('_arm64.deb') },
  { os: 'linux', system: 'Fedora, RHEL, openSUSE', detail: '.rpm, x86_64', match: (n) => n.endsWith('.x86_64.rpm') },
  { os: 'linux', system: 'Fedora, RHEL, openSUSE', detail: '.rpm, ARM64', match: (n) => n.endsWith('.aarch64.rpm') },
];

export async function latestRelease(): Promise<Release> {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.json();
}

export function assetFor(release: Release | null, pkg: Package): Asset | undefined {
  return release?.assets.find((a) => pkg.match(a.name));
}

export function visitorOs(): Os | null {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|Android/i.test(ua)) return null;
  if (/Mac/i.test(ua)) return 'macos';
  if (/Win/i.test(ua)) return 'windows';
  if (/Linux|X11/i.test(ua)) return 'linux';
  return null;
}

export function megabytes(bytes: number): string {
  return `${(bytes / 1048576).toFixed(0)} MB`;
}
