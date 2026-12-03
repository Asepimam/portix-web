import { useEffect, useState } from 'react';
import {
  PACKAGES,
  RELEASES_URL,
  REPO,
  assetFor,
  latestRelease,
  megabytes,
  visitorOs,
  type Os,
  type Release,
} from './release';

const GITHUB = `https://github.com/${REPO}`;

const OS_NAME: Record<Os, string> = { macos: 'macOS', windows: 'Windows', linux: 'Linux' };

const FEATURES = [
  {
    title: 'Servers',
    points: [
      'Profiles in a grid or a list, grouped and tagged',
      'Jump hosts, and host keys checked before you trust a server',
      'Passwords in Keychain, the Secret Service or Credential Manager',
    ],
  },
  {
    title: 'Terminals',
    points: [
      'Split a tab into 2, 3 or 4 panes, and type into all at once',
      'Themes such as Dracula, and a see-through background',
      'Scroll back and select text while logs keep running',
    ],
  },
  {
    title: 'Files',
    points: [
      'Browse, upload, download and rename over SFTP',
      'Open a remote file in a local app',
      'The local copy is deleted and locked when you disconnect',
    ],
  },
  {
    title: 'Extensions',
    points: [
      'Install tools and themes from the Store',
      'Kubernetes: pods and their logs, read-only',
      'Each extension runs sandboxed, with only the access you accept',
    ],
  },
];

function useRelease() {
  const [release, setRelease] = useState<Release | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    latestRelease().then(setRelease, () => setFailed(true));
  }, []);
  return { release, failed };
}

function Header() {
  return (
    <header className="border-b border-ink-600/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5 font-semibold text-white">
          <img src="/portix-icon.png" alt="" className="h-7 w-7" />
          Portix
        </a>
        <nav className="flex items-center gap-5 text-sm sm:gap-7">
          <a href="#features" className="hidden hover:text-white sm:inline">Features</a>
          <a href="#download" className="hover:text-white">Download</a>
          <a href={GITHUB} className="hover:text-white">GitHub</a>
        </nav>
      </div>
    </header>
  );
}

function Hero({ release }: { release: Release | null }) {
  const os = visitorOs();
  // Linux has several packages: send people to the table to pick one.
  const pkg = os && os !== 'linux' ? PACKAGES.find((p) => p.os === os) : undefined;
  const asset = pkg && assetFor(release, pkg);
  return (
    <section id="top" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
          SSH terminals and SFTP files, in one native app.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-400">
          Portix is a free, open-source SSH client written in Rust. It runs on macOS, Linux and Windows.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={asset?.browser_download_url ?? '#download'}
            className="rounded-md bg-accent px-5 py-3 font-semibold text-ink-950 hover:bg-green-400"
          >
            {os ? `Download for ${OS_NAME[os]}` : 'Download'}
          </a>
          <a href="#download" className="rounded-md border border-ink-600 px-5 py-3 font-semibold text-white hover:bg-ink-800">
            All downloads
          </a>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          {release ? `${release.tag_name} · ` : ''}Apache-2.0
        </p>
      </div>
      <img
        src="/portix-app.png"
        alt="Portix showing a grid of SSH profiles with buttons to open Files or a Terminal"
        width={1600}
        height={620}
        className="mt-14 w-full rounded-xl border border-ink-600 shadow-2xl shadow-black/50"
      />
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <h2 className="text-2xl font-semibold text-white">What it does</h2>
      <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title}>
            <h3 className="font-semibold text-white">{f.title}</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-400">
              {f.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Download({ release, failed }: { release: Release | null; failed: boolean }) {
  return (
    <section id="download" className="border-t border-ink-600/60 bg-ink-900">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <h2 className="text-2xl font-semibold text-white">Download</h2>
        <p className="mt-3 text-slate-400">
          {release ? (
            <>
              Portix {release.tag_name}, from the{' '}
              <a href={release.html_url} className="text-accent hover:underline">GitHub release</a>.
            </>
          ) : failed ? (
            <>
              The list could not be loaded. Get the files from{' '}
              <a href={RELEASES_URL} className="text-accent hover:underline">GitHub releases</a>.
            </>
          ) : (
            'Loading the latest release…'
          )}
        </p>

        <ul className="mt-8 divide-y divide-ink-600 rounded-lg border border-ink-600 bg-ink-950">
          {PACKAGES.map((pkg) => {
            const asset = assetFor(release, pkg);
            return (
              <li key={pkg.detail} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 sm:px-5">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-white">{pkg.system}</div>
                  <div className="text-sm text-slate-400">{pkg.detail}</div>
                </div>
                {asset && <span className="text-sm text-slate-500">{megabytes(asset.size)}</span>}
                <a
                  href={asset?.browser_download_url ?? RELEASES_URL}
                  className="rounded-md border border-ink-600 px-4 py-2 text-sm font-semibold text-white hover:border-accent hover:text-accent"
                  aria-label={`Download for ${pkg.system}, ${pkg.detail}`}
                >
                  Download
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-2">
          <div>
            <h3 className="font-semibold text-white">Install on Linux</h3>
            <pre className="mt-3 overflow-x-auto rounded-md border border-ink-600 bg-ink-950 p-4 font-mono text-xs text-slate-300">
{`sudo apt install ./portix_*_amd64.deb    # Debian, Ubuntu
sudo dnf install ./portix-*.x86_64.rpm   # Fedora`}
            </pre>
            <p className="mt-3">
              Saving passwords needs <code className="font-mono text-slate-300">secret-tool</code>. The packages recommend it.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white">The first time you open it</h3>
            <p className="mt-3">
              The builds are not signed with a paid certificate yet. On macOS, right-click Portix.app and choose Open. On
              Windows, SmartScreen may ask you to confirm under "More info".
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink-600/60">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500 sm:px-6">
        <p>
          Portix is open source under Apache-2.0. The source is on{' '}
          <a href={GITHUB} className="text-slate-300 hover:text-white">GitHub</a>.
        </p>
        <p className="mt-2">
          Built on{' '}
          <a href="https://github.com/zed-industries/zed/tree/main/crates/gpui" className="text-slate-300 hover:text-white">gpui</a>{' '}
          by Zed Industries and{' '}
          <a href="https://github.com/alacritty/alacritty" className="text-slate-300 hover:text-white">alacritty_terminal</a>{' '}
          by the Alacritty project, with thanks.
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  const { release, failed } = useRelease();
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero release={release} />
        <Features />
        <Download release={release} failed={failed} />
      </main>
      <Footer />
    </div>
  );
}
