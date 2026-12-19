import { useEffect, useState } from 'react';
import {
  PACKAGES,
  RELEASES_URL,
  assetFor,
  latestRelease,
  megabytes,
  visitorOs,
  type Os,
  type Release,
} from './release';
import { STORE_REPO } from './store';
import { Shell, SDK_REPO } from './site';
import { ExtensionCard } from './extensions';
import { useExtensions } from './useExtensions';

const OS_NAME: Record<Os, string> = { macos: 'macOS', windows: 'Windows', linux: 'Linux' };

const FEATURES = [
  {
    title: 'Servers',
    points: [
      'Profiles in a grid or a list, grouped, colored and tagged',
      'Import from ~/.ssh/config, a CSV sheet, PuTTY, MobaXterm or SecureCRT',
      'Jump hosts, and host keys checked before you trust a server',
      'Passwords in Keychain, the Secret Service or Credential Manager, never in the import',
    ],
  },
  {
    title: 'Terminals',
    points: [
      'Split a tab into 2, 3 or 4 panes, and type into all at once',
      'Workspaces you can name, and drag a tab onto a pane to split it',
      'Themes such as Dracula, light or dark, and one of its own per profile',
      'Find in the output, zoom, and select by word, line or rectangle while logs run',
    ],
  },
  {
    title: 'Files',
    points: [
      'Browse, upload, download, rename and change permissions, with a transfer queue',
      'Search below a remote folder, with paths completed as you type',
      'Edit in a local app; each save shows a diff and asks before it uploads',
      'The local copy is deleted and locked when you disconnect',
    ],
  },
  {
    title: 'Tunnels',
    points: [
      'Local, remote and dynamic (SOCKS) port forwards, as ssh -L, -R and -D',
      'Pick a server and a service such as PostgreSQL; the port is chosen for you',
      'Start and stop each one from its row, and see when one drops',
    ],
  },
  {
    title: 'Cloud storage',
    points: [
      'S3 and S3-compatible storage: AWS, MinIO, Cloudflare R2, Wasabi',
      'WebDAV, such as Nextcloud or a NAS at home',
      'Opened in the same Files window, listed beside your SSH profiles',
    ],
  },
  {
    title: 'Extensions',
    points: [
      'Install tools and themes from the Store',
      'Kubernetes: workloads and every pod\'s logs; redeploy and scale only once you confirm',
      'Extensions can call HTTP, gRPC, WebSockets and event streams, and keep secrets in the keychain',
      'Each one runs sandboxed in WebAssembly, with only the access you accept',
    ],
  },
];

const EXTRAS = [
  { title: 'Updates itself', text: 'A new release downloads, is checked against its SHA-256, and starts when you press Relaunch.' },
  { title: 'Light, dark or system', text: 'Pick how Portix looks on first start, and change it any time from View → Appearance.' },
  { title: 'Demo mode', text: 'portix --demo runs the whole app on sample servers: no network, no passwords, none of your files.' },
];

function useRelease() {
  const [release, setRelease] = useState<Release | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    latestRelease().then(setRelease, () => setFailed(true));
  }, []);
  return { release, failed };
}

function Hero({ release }: { release: Release | null }) {
  const os = visitorOs();
  // Linux has several packages: send people to the table to pick one. A browser does not
  // say reliably which Mac it runs on: the button is for Apple silicon, Intel has a link.
  const pkg = os && os !== 'linux' ? PACKAGES.find((p) => p.os === os) : undefined;
  const intel = os === 'macos' ? assetFor(release, PACKAGES[1]) : undefined;
  const asset = pkg && assetFor(release, pkg);
  return (
    <section id="top" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
          SSH terminals and SFTP files, in one native app.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-400">
          Portix is a free, open-source SSH client written in Rust, with port forwarding, S3 and WebDAV storage, and
          sandboxed extensions. It runs on macOS, Linux and Windows.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={asset?.browser_download_url ?? '#download'}
            className="rounded-md bg-accent px-5 py-3 font-semibold text-ink-950 hover:bg-green-400"
          >
            {os === 'macos' ? 'Download for Mac (Apple silicon)' : os ? `Download for ${OS_NAME[os]}` : 'Download'}
          </a>
          <a href="#download" className="rounded-md border border-ink-600 px-5 py-3 font-semibold text-white hover:bg-ink-800">
            All downloads
          </a>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          {release ? `${release.tag_name} · ` : ''}Apache-2.0
          {intel && intel.name.includes('-intel') && (
            <>
              {' · '}
              <a href={intel.browser_download_url} className="underline hover:text-white">
                Mac with Intel?
              </a>
            </>
          )}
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
    <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:py-24 sm:px-6">
      <h2 className="text-2xl font-semibold text-white">What it does</h2>
      <div className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
      <div className="mt-14 grid gap-x-10 gap-y-6 border-t border-ink-600/60 pt-10 sm:grid-cols-2 lg:grid-cols-3">
        {EXTRAS.map((x) => (
          <div key={x.title}>
            <h3 className="text-sm font-semibold text-white">{x.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{x.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Extensions() {
  const { list, failed } = useExtensions();
  return (
    <section id="extensions" className="border-t border-ink-600/60">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-white">Extensions</h2>
            <p className="mt-3 text-slate-400">
              Add tools and terminal themes from the Store. Each extension runs sandboxed in WebAssembly, with only the
              access you accept when you install it.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/extensions/" className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-ink-950 hover:bg-green-400">
              Browse all extensions
            </a>
            <a href="/docs/" className="rounded-md border border-ink-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-800">
              Build your own
            </a>
          </div>
        </div>

        {failed ? (
          <p className="mt-8 text-slate-400">
            The list could not be loaded. It is also on{' '}
            <a href={STORE_REPO} className="text-accent hover:underline">GitHub</a>.
          </p>
        ) : !list ? (
          <p className="mt-8 text-slate-400">Loading the Store…</p>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Tools first: a theme says less about what an extension can do. */}
            {[...list]
              .sort((a, b) => Number(a.provides.includes('Themes')) - Number(b.provides.includes('Themes')))
              .slice(0, 3)
              .map((e) => (
                <ExtensionCard key={e.id} e={e} />
              ))}
          </div>
        )}
        {list && list.length > 3 && (
          <p className="mt-6 text-sm text-slate-500">
            And {list.length - 3} more on the <a href="/extensions/" className="text-accent hover:underline">Extensions page</a>.
          </p>
        )}
        <p className="mt-6 text-sm text-slate-500">
          Written in Rust with the <a href={SDK_REPO} className="text-slate-300 hover:text-white">portix-extension</a> kit:
          a theme needs no code, a view is a WebAssembly component.
        </p>
      </div>
    </section>
  );
}

function Download({ release, failed }: { release: Release | null; failed: boolean }) {
  return (
    <section id="download" className="border-t border-ink-600/60 bg-ink-900">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24 sm:px-6">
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

        <div className="mt-10 grid grid-cols-1 gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-2 [&>*]:min-w-0">
          <div>
            <h3 className="font-semibold text-white">Install on Linux</h3>
            <pre className="mt-3 overflow-x-auto rounded-md border border-ink-600 bg-ink-950 p-4 font-mono text-xs text-slate-300">
{`chmod +x Portix-*.AppImage && ./Portix-*.AppImage   # any Linux
sudo apt install ./portix_*_amd64.deb    # Debian, Ubuntu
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

export default function App() {
  const { release, failed } = useRelease();
  return (
    <Shell page="home">
      <Hero release={release} />
      <Features />
      <Extensions />
      <Download release={release} failed={failed} />
    </Shell>
  );
}
