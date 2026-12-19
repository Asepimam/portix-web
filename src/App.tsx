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
import { STORE_REPO, fileName, httpsOnly, kilobytes, matches, storeExtensions, type Extension } from './store';

const GITHUB = `https://github.com/${REPO}`;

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
          <a href="#extensions" className="hover:text-white">Extensions</a>
          <a href="#download" className="hover:text-white">Download</a>
          <a href={GITHUB} className="hover:text-white">GitHub</a>
        </nav>
      </div>
    </header>
  );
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

function useExtensions() {
  const [list, setList] = useState<Extension[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    storeExtensions().then(setList, () => setFailed(true));
  }, []);
  return { list, failed };
}

function Extensions() {
  const { list, failed } = useExtensions();
  const [query, setQuery] = useState('');
  const shown = list?.filter((e) => matches(e, query)) ?? [];
  return (
    <section id="extensions" className="border-t border-ink-600/60">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-white">Extensions</h2>
            <p className="mt-3 text-slate-400">
              The same list as the Store inside Portix. Install from the app, or download a package and install it by hand.
            </p>
          </div>
          <label className="w-full sm:w-80">
            <span className="sr-only">Search extensions</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search extensions"
              className="w-full rounded-md border border-ink-600 bg-ink-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent"
            />
          </label>
        </div>

        {failed ? (
          <p className="mt-8 text-slate-400">
            The list could not be loaded. It is also on{' '}
            <a href={STORE_REPO} className="text-accent hover:underline">GitHub</a>.
          </p>
        ) : !list ? (
          <p className="mt-8 text-slate-400">Loading the Store…</p>
        ) : shown.length === 0 ? (
          <p className="mt-8 text-slate-400">Nothing matches “{query.trim()}”.</p>
        ) : (
          <ul className="mt-8 divide-y divide-ink-600 rounded-lg border border-ink-600 bg-ink-900">
            {shown.map((e) => (
              <ExtensionRow key={e.id} e={e} />
            ))}
          </ul>
        )}

        <div className="mt-10 max-w-3xl text-sm leading-relaxed text-slate-400">
          <h3 className="font-semibold text-white">Install a downloaded package</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>Check the file against the SHA-256 shown for it, then unpack it into a folder of its own:</li>
          </ol>
          <pre className="mt-3 overflow-x-auto rounded-md border border-ink-600 bg-ink-950 p-4 font-mono text-xs text-slate-300">
{`shasum -a 256 name-1.0.0.tar.gz               # macOS, Linux
certutil -hashfile name-1.0.0.tar.gz SHA256   # Windows

mkdir name
tar -xzf name-1.0.0.tar.gz -C name            # tar comes with Windows 10 and 11`}
          </pre>
          <ol start={2} className="mt-3 list-decimal space-y-2 pl-5">
            <li>
              In Portix, open Extensions, choose <span className="text-slate-200">Install Dev Extension</span> and pick that
              folder. Portix shows what the extension asks to do before it is turned on.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

function ExtensionRow({ e }: { e: Extension }) {
  const download = httpsOnly(e.download);
  const source = httpsOnly(e.repository);
  return (
    <li className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-start sm:gap-8 sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-semibold text-white">{e.name}</h3>
          <span className="text-sm text-slate-500">{e.version}</span>
          {e.authors.length > 0 && <span className="text-sm text-slate-500">by {e.authors.join(', ')}</span>}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{e.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {e.provides.map((p) => (
            <span key={p} className="rounded border border-ink-600 px-2 py-0.5 text-slate-300">{p}</span>
          ))}
          {source && (
            <a href={source} className="ml-1 text-slate-400 hover:text-white">Source</a>
          )}
        </div>
        <details className="mt-3 text-xs text-slate-500">
          <summary className="cursor-pointer select-none hover:text-slate-300">SHA-256</summary>
          <code className="mt-1 block break-all font-mono text-slate-400">{e.sha256}</code>
        </details>
      </div>
      {download && (
        <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-1.5">
          <a
            href={download}
            download={fileName(download)}
            className="rounded-md border border-ink-600 px-4 py-2 text-sm font-semibold text-white hover:border-accent hover:text-accent"
            aria-label={`Download ${e.name} ${e.version}`}
          >
            Download
          </a>
          <span className="text-xs text-slate-500">{fileName(download)} · {kilobytes(e.size)}</span>
        </div>
      )}
    </li>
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

const THANKS = [
  { name: 'gpui', by: 'Zed Industries', href: 'https://github.com/zed-industries/zed/tree/main/crates/gpui' },
  { name: 'alacritty_terminal', by: 'the Alacritty project', href: 'https://github.com/alacritty/alacritty' },
  { name: 'russh', by: 'its contributors', href: 'https://github.com/Eugeny/russh' },
  { name: 'russh-sftp', by: 'its contributors', href: 'https://github.com/AspectUnk/russh-sftp' },
  { name: 'Wasmtime', by: 'the Bytecode Alliance', href: 'https://github.com/bytecodealliance/wasmtime' },
  { name: 'Tokio', by: 'the Tokio project', href: 'https://github.com/tokio-rs/tokio' },
  { name: 'Serde', by: 'its contributors', href: 'https://github.com/serde-rs/serde' },
];

function Footer() {
  return (
    <footer className="border-t border-ink-600/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-slate-500 sm:px-6 md:grid-cols-[1fr_2fr]">
        <div>
          <p>&copy; {new Date().getFullYear()} Portix. Open source under Apache-2.0.</p>
          <p className="mt-2">
            The source is on{' '}
            <a href={GITHUB} className="text-slate-300 hover:text-white">GitHub</a>.
          </p>
        </div>
        <div>
          <p>Portix is built on the work of others. Thank you to:</p>
          <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {THANKS.map((t) => (
              <li key={t.name}>
                <a href={t.href} className="text-slate-300 hover:text-white">{t.name}</a> by {t.by}
              </li>
            ))}
          </ul>
        </div>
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
        <Extensions />
        <Download release={release} failed={failed} />
      </main>
      <Footer />
    </div>
  );
}
