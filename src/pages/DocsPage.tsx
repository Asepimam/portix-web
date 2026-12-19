// How to build an extension, from the portix-extension README.
import { useEffect, useState, type ReactNode } from 'react';
import { C, Code, SDK_REPO, Shell } from '../site';
import { STORE_REPO } from '../store';

const SDK_BLOB = `${SDK_REPO}/blob/main`;

const TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'quick-start', label: 'Quick start' },
  { id: 'folder', label: 'The folder' },
  { id: 'manifest', label: 'extension.toml' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'themes', label: 'Terminal themes' },
  { id: 'views', label: 'Views and code' },
  { id: 'host-api', label: 'What the code can call' },
  { id: 'nodes', label: 'UI nodes' },
  { id: 'publish', label: 'Publish to the Store' },
  { id: 'limits', label: 'Limits' },
];

/** The TOC entry whose section has reached the top of the window, under the header. */
function useActive() {
  const [active, setActive] = useState(TOC[0].id);
  useEffect(() => {
    const update = () => {
      let current = TOC[0].id;
      for (const t of TOC) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= 120) current = t.id;
      }
      // At the very bottom the last short sections can never reach the top.
      if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = TOC[TOC.length - 1].id;
      setActive(current);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);
  return active;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-ink-600/60 pt-10 first:border-t-0 first:pt-0">
      <h2 className="group text-2xl font-semibold text-white">
        {title}
        <a href={`#${id}`} className="ml-2 text-slate-600 opacity-0 group-hover:opacity-100" aria-label={`Link to ${title}`}>
          #
        </a>
      </h2>
      <div className="docs mt-4 space-y-4 text-[15px] leading-relaxed text-slate-400">{children}</div>
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-ink-600">
      <table className="w-full text-left text-sm">
        <thead className="bg-ink-900 text-slate-300">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-600 align-top">
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={`px-4 py-2.5 ${j === 0 ? 'whitespace-nowrap text-slate-200' : ''}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-slate-300">{children}</div>
  );
}

const MANIFEST = `id = "my-theme"              # a-z, 0-9 and -, 2 to 40 long; never changes
name = "My theme"
version = "0.1.0"            # 1.2.3, optionally 1.2.3-beta.1
schema_version = 1           # the manifest layout; this Portix reads 1
min_portix = "0.1.2"         # optional: the oldest Portix it works in
authors = ["Jane <jane@example.com>"]
description = "Deep blue, easy on the eyes."
repository = "https://github.com/jane/my-theme"

# Contributions: what it adds.
terminal_themes = ["themes/my-theme.json"]

[views.logs]                 # a screen of its own; needs extension.wasm
label = "Logs"
icon = "icons/logs.svg"      # rail icon; fill="currentColor" follows the rail's colors
compact = true               # smaller built-in nodes (default false)
console = true               # a Console bar at the view's foot (default false; Portix 0.1.18)

# Capabilities: what it may do beyond its own files.
[[capabilities]]
kind = "storage"

[[capabilities]]
kind = "network"
origin = "https://kibana.example.com"   # exactly one origin per entry

[[capabilities]]
kind = "process:exec"
command = "kubectl"
args = ["get", "**"]         # * = one argument, ** = the rest`;

const THEME = `{
  "name": "Harbor",
  "foreground": "#d6e2f0",
  "background": "#0f1b2a",
  "ansi": ["#1b2a3d", "#e06c75", "#7fc8a9", "#e5c07b", "#61a8f2", "#c39ac9", "#56c3d4", "#c9d6e3",
           "#4a5d75", "#f0838c", "#98dbbe", "#f2d398", "#8bc1fa", "#d7b4dc", "#7dd6e4", "#ffffff"]
}`;

const CARGO = `[lib]
crate-type = ["cdylib"]

[dependencies]
portix-extension = { git = "https://github.com/chimeramutate/portix-extension", default-features = false, features = ["guest"] }
serde_json = "1"`;

const RUST = `use portix_extension::guest::{Guest, export_extension};
use portix_extension::ui::{Node, TextStyle};

struct Hello;

impl Guest for Hello {
    fn render(_view: String) -> String {
        Node::text("Hello from an extension", TextStyle::Title).to_json()
    }
    fn event(_view: String, _id: String, _value: String) {}
}

export_extension!(Hello);`;

const HOST_API: [string, ReactNode, string, string][] = [
  ['host', <>
    <C>log</C>, <C>error</C>: a line in the extension's console; <C>error</C> marks it red.
  </>, '—', ''],
  ['process', <>
    <C>run(command, args)</C>: a program on this computer, with its exit status, stdout and stderr.{' '}
    <C>run-all(calls)</C>: up to 8 at once, answers in order.
  </>, 'process:exec', ''],
  ['storage', <>
    <C>get</C>, <C>set</C>: small text settings that outlive Portix, at most 64 KB. An empty value removes the key.
  </>, 'storage', ''],
  ['secrets', <>
    <C>get</C>, <C>set</C>, <C>remove</C>, <C>keys</C>: passwords and tokens in the system keychain, removed on uninstall.
  </>, 'storage', ''],
  ['folders', <>
    <C>home</C>, <C>entries</C>, <C>read</C>, <C>write</C>, <C>remove</C>: text files in the extension's own folder and
    folders the user picked; paths stay inside, files up to 8 MB.
  </>, 'storage', ''],
  ['files', <>
    <C>write</C>, <C>read</C>, <C>remove</C>: private files in the extension's folder, up to 256 KB each.
  </>, 'storage', ''],
  ['http', <>
    <C>send</C>: method, url, headers, body; text answer up to 10 MB, 30 s timeout. <C>send-with</C>: timeout,
    redirects, certificate check, proxy, multipart or a picked file (100 MB).
  </>, 'network', ''],
  ['http', <>
    <C>send-bytes</C>: the answer as bytes, for images and files.
  </>, 'network', '0.1.14'],
  ['http', <>
    <C>start</C>, <C>answer</C>, <C>cancel</C>: send without waiting; up to 8 at once.
  </>, 'network', '0.1.18'],
  ['streams', <>
    <C>open</C>, <C>send</C>, <C>take</C>, <C>close</C>: WebSockets and server-sent events, up to 8 open.
  </>, 'network', '0.1.14'],
  ['grpc', <>
    <C>call(request)</C>: gRPC over HTTP/2 (h2c or TLS); messages as protobuf bytes you encode and decode.
  </>, 'network', '0.1.15'],
  ['ssh', <>
    <C>profiles()</C>, <C>run</C>, <C>run-all</C>: commands on the SSH profiles the user allowed, over Portix's own SSH.
    The extension never sees the address, user or password.
  </>, 'ssh:exec', ''],
];

const NODES: { group: string; items: [string, string][] }[] = [
  {
    group: 'Layout',
    items: [
      ['column, row', 'Children stacked or side by side.'],
      ['split', 'A narrow side column at the left and the main area beside it.'],
      ['panes', 'Two panes with a draggable divider, side by side or one below; each scrolls on its own.'],
      ['aside', 'A panel at the right that the user sizes, opens and shuts by dragging its edge.'],
      ['dialog', 'A card over the page with a title and Close; Escape closes it too.'],
      ['tabs', 'A strip of tabs: closable, a + button, a right-click menu and a finder for closed tabs.'],
      ['nav', 'Links under headings, like a cluster explorer\'s sections.'],
    ],
  },
  {
    group: 'Show data',
    items: [
      ['text', 'Text in a style such as Title.'],
      ['table', 'Rows with search, checkboxes, or cells you click to copy.'],
      ['cards', 'A grid of cards like Portix\'s SSH profiles, with search.'],
      ['tree', 'Branches with tags, badges, menus, rename in place and drag to move.'],
      ['log', 'Lines with time, level and source in columns, a find bar, and follow mode.'],
      ['viewer', 'Text to read, such as a response body, with find and copy.'],
      ['steps', 'A row of steps, each done, failed or waiting.'],
      ['image', 'PNG, JPEG, GIF, WebP, SVG or BMP from base64.'],
      ['web', 'A web page drawn inside the view (one per view).'],
      ['empty', 'Nothing, as a placeholder.'],
    ],
  },
  {
    group: 'Take input',
    items: [
      ['button', 'Sends an event when clicked.'],
      ['form', 'Text fields and a button; secret, multiline, code and inline fields.'],
      ['pairs', 'Key-value rows with on/off boxes, and optional secret rows.'],
      ['select', 'A dropdown, with colors and a search box.'],
      ['choice', 'A few options as radio buttons.'],
      ['file', 'Opens the file dialog; gives the path, the text, or a folder.'],
      ['save', 'Opens the save dialog and writes content to the chosen file.'],
      ['open', 'Writes an HTML page and opens it in the browser.'],
      ['variables', 'Marks {{name}} in every text box, with values on hover.'],
    ],
  },
  {
    group: 'Primitives, for a look of your own',
    items: [
      ['box', 'Children in a row or column, with click, copy, tip, keys and file picking.'],
      ['label', 'Text, with colored byte ranges.'],
      ['icon', 'One of Portix\'s icons, or a file icon such as file:python.'],
      ['input', 'A text field with change and submit events.'],
      ['scroll', 'Children with a scrollbar; lazy draws only what is in view.'],
    ],
  },
];

export default function DocsPage() {
  const active = useActive();
  // The page is drawn after load, so the browser's own jump to #section found nothing yet.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <Shell page="docs">
      <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <p className="text-sm font-medium text-accent">Docs</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">Build an extension</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-400">
          Add terminal themes with a JSON file, or whole tools with screens of their own, written in Rust and run as
          WebAssembly. The kit, the rules and the examples are in{' '}
          <a href={SDK_REPO} className="text-accent hover:underline">portix-extension</a>.
        </p>
      </div>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-24 space-y-1 border-l border-ink-600 text-sm">
            {TOC.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  className={`-ml-px block border-l py-1 pl-4 ${
                    active === t.id ? 'border-accent text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="min-w-0 max-w-3xl space-y-14">
          <details className="rounded-lg border border-ink-600 bg-ink-900 px-4 py-3 text-sm lg:hidden">
            <summary className="cursor-pointer select-none font-medium text-white">On this page</summary>
            <ul className="mt-3 space-y-2">
              {TOC.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="text-slate-400 hover:text-white">{t.label}</a>
                </li>
              ))}
            </ul>
          </details>
          <Section id="overview" title="Overview">
            <p>
              An extension is a folder: a manifest that says what it is, files for what needs no code (themes), and{' '}
              <C>extension.wasm</C> for what does (views). It works the way{' '}
              <a href="https://zed.dev/docs/extensions" className="text-accent hover:underline">Zed's extensions</a> do.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-ink-600 bg-ink-900 p-4">
                <h3 className="font-semibold text-white">Themes</h3>
                <p className="mt-1 text-sm">No code. One JSON file per terminal theme, shown in the theme picker.</p>
              </div>
              <div className="rounded-lg border border-ink-600 bg-ink-900 p-4">
                <h3 className="font-semibold text-white">Views</h3>
                <p className="mt-1 text-sm">
                  A screen and a rail entry, drawn by Portix from a tree of nodes your code returns. Example:{' '}
                  <a href="https://github.com/chimeramutate/portix-kubernetes" className="text-accent hover:underline">Kubernetes</a>.
                </p>
              </div>
            </div>
            <Note>
              The code runs in a sandbox: no files, network or programs unless the user accepts a capability for them at
              install. No capability ever gives an extension the user's SSH profiles, terminals, passwords or keys.
            </Note>
          </Section>

          <Section id="quick-start" title="Quick start">
            <p>Install the command-line tool, start a theme, and check it the way Portix will:</p>
            <Code>{`cargo install --git https://github.com/chimeramutate/portix-extension
portix-extension new my-theme --name "My theme"
# edit my-theme/themes/my-theme.json
portix-extension check my-theme`}</Code>
            <p>Then, in Portix:</p>
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>Open <strong className="text-slate-200">Extensions</strong> in the rail.</li>
              <li>Click <strong className="text-slate-200">Install dev extension…</strong> and choose the <C>my-theme</C> folder.</li>
              <li>Portix shows what it adds and what it asks to do. Click <strong className="text-slate-200">Install</strong>.</li>
            </ol>
            <p>
              The theme now shows in the terminal theme picker (the palette in the terminal footer), under{' '}
              <strong className="text-slate-200">From extensions</strong>. To update, raise <C>version</C> and install the
              folder again; Portix keeps its on/off switch.
            </p>
          </Section>

          <Section id="folder" title="The folder">
            <Code>{`my-theme/
  extension.toml       what it is, what it adds, what it may do
  themes/my-theme.json one file per terminal theme
  extension.wasm       code, for views`}</Code>
            <p>
              Portix copies only the files the manifest names. A symlink anywhere in the folder is refused, because it
              could point at any file on the computer.
            </p>
          </Section>

          <Section id="manifest" title="extension.toml">
            <Code label="extension.toml">{MANIFEST}</Code>
            <p>Portix refuses the install, and says why, when:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>the manifest has a key, contribution or capability it doesn't know;</li>
              <li><C>schema_version</C> is not 1;</li>
              <li>the <C>id</C>, <C>version</C> or a path is invalid;</li>
              <li>a theme doesn't parse;</li>
              <li>a view is declared but there is no <C>extension.wasm</C>;</li>
              <li>this Portix is older than <C>min_portix</C>.</li>
            </ul>
            <p>
              Set <C>min_portix</C> when your view uses something that came with a newer Portix, such as a new kind of
              node. An installed extension that needs a newer Portix is listed as not working, with the reason.
            </p>
          </Section>

          <Section id="capabilities" title="Capabilities">
            <p>Each capability is one <C>[[capabilities]]</C> entry. The user sees them all before installing.</p>
            <Table
              head={['kind', 'Grants', 'Rules']}
              rows={[
                [<C>storage</C>, 'Its own settings, private files and secrets on this computer', 'None'],
                [<C>network</C>, <>HTTP, streams and gRPC to <C>origin</C></>, <>One <C>https://</C> origin, no path or user. Plain <C>http://</C> only for localhost. <C>*</C> alone allows every address, for an HTTP client.</>],
                [<C>process:exec</C>, 'Running one program on this computer', <><C>command</C> is a name on <C>PATH</C>, never a path; <C>args</C> is a pattern.</>],
                [<C>ssh:exec</C>, 'Running one program on SSH profiles the user allows', 'The same patterns. Portix quotes each argument for the server\'s shell and checks host keys.'],
              ]}
            />
            <p>Argument patterns for <C>args</C>:</p>
            <Table
              head={['Pattern', 'Matches']}
              rows={[
                [<C>*</C>, 'Exactly one argument.'],
                [<C>?</C>, <>One safe argument: letters, digits and <C>- . _ : @ / =</C>, not starting with <C>-</C>. Use it for names that reach a shell elsewhere, as <C>ssh host -- kubectl …</C> does.</>],
                [<C>**</C>, 'The rest of the arguments (last only).'],
                [<C>a|b|c</C>, 'Exactly one of those words.'],
              ]}
            />
            <p>No shell runs on this computer, so nothing in an argument is expanded.</p>
          </Section>

          <Section id="themes" title="Terminal themes">
            <p>Each theme is a JSON file in <C>themes/</C>:</p>
            <Code label="themes/harbor.json">{THEME}</Code>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Colors are <C>#rrggbb</C>.</li>
              <li>
                <C>ansi</C> holds exactly 16 colors: black, red, green, yellow, blue, magenta, cyan, white, then the bright
                version of each in the same order.
              </li>
              <li>If another theme already has the name, Portix adds your extension's name after it.</li>
            </ul>
            <p>
              A complete example: <a href={`${SDK_REPO}/tree/main/examples/harbor-theme`} className="text-accent hover:underline">examples/harbor-theme</a>.
            </p>
          </Section>

          <Section id="views" title="Views and code">
            <p>
              A view gives the extension a screen and a rail entry. Your code describes the screen as a tree of nodes and
              Portix draws it in its own style, light or dark. Portix calls two functions:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li><C>render(view)</C> returns the view as JSON.</li>
              <li><C>event(view, id, value)</C> runs when the user acts on something; then Portix calls <C>render</C> again.</li>
            </ul>
            <p>
              The interface is <a href={`${SDK_BLOB}/wit/portix.wit`} className="text-accent hover:underline">wit/portix.wit</a>{' '}
              (<C>portix:extension@0.1.0</C>). To write it in Rust, add a <C>[views.*]</C> entry to the manifest and make a
              library crate:
            </p>
            <Code label="Cargo.toml">{CARGO}</Code>
            <Code label="src/lib.rs">{RUST}</Code>
            <p>Build it and copy the result into the extension folder:</p>
            <Code>{`rustup target add wasm32-wasip2
cargo build --target wasm32-wasip2 --release
cp target/wasm32-wasip2/release/<crate>.wasm extension.wasm`}</Code>
          </Section>

          <Section id="host-api" title="What the code can call">
            <p>
              Each interface lives under <C>portix::extension::</C>. A call that no accepted capability allows returns an
              error.
            </p>
            <Table
              head={['Interface', 'What it does', 'Needs', 'Since']}
              rows={HOST_API.map(([name, what, needs, since]) => [
                <C>{name}</C>,
                what,
                needs === '—' ? <span className="text-slate-500">—</span> : <C>{needs}</C>,
                since ? `Portix ${since}` : '',
              ])}
            />
          </Section>

          <Section id="nodes" title="UI nodes">
            <p>
              <C>render</C> returns a tree of these. Their full fields are in{' '}
              <a href={`${SDK_BLOB}/src/ui.rs`} className="text-accent hover:underline">src/ui.rs</a>.
            </p>
            <div className="grid gap-6 sm:grid-cols-2">
              {NODES.map((g) => (
                <div key={g.group} className="rounded-lg border border-ink-600 bg-ink-900 p-4">
                  <h3 className="font-semibold text-white">{g.group}</h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    {g.items.map(([n, d]) => (
                      <div key={n}>
                        <dt className="font-mono text-[13px] text-slate-200">{n}</dt>
                        <dd className="text-slate-400">{d}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <p>
              Primitives take a <C>style</C>: direction, gap, padding, align, sizes, background, border, radius, text color
              and size, <C>float</C> for dropdowns, and more. Colors are theme tokens (<C>bg</C>, <C>surface</C>,{' '}
              <C>border</C>, <C>text</C>, <C>muted</C>, <C>accent</C>, <C>danger</C>, …), so a page follows light and dark.
            </p>
            <Note>
              Portix refuses a tree deeper than 24 levels, with more than 5000 parts, or larger than 4 MB.
            </Note>
          </Section>

          <Section id="publish" title="Publish to the Store">
            <p>
              The Store in Portix, and the <a href="/extensions/" className="text-accent hover:underline">Extensions page</a>,
              list what is in <a href={STORE_REPO} className="text-accent hover:underline">portix-extensions</a>. To add yours:
            </p>
            <ol className="list-decimal space-y-3 pl-5">
              <li>
                Make the package. This writes <C>my-theme-0.1.0.tar.gz</C> and prints its entry: id, version, download URL,
                SHA-256 and size.
                <Code>{`portix-extension package my-theme \\
  --url https://github.com/you/my-theme/releases/download/v0.1.0/my-theme-0.1.0.tar.gz`}</Code>
              </li>
              <li>Upload the <C>.tar.gz</C> as a release file at that URL.</li>
              <li>Open a pull request to <C>portix-extensions</C> that adds the entry to <C>extensions.json</C>.</li>
            </ol>
            <p>
              Before installing from the Store, Portix checks that the download's SHA-256 matches the entry, and that the
              archive holds only what an extension may contain. A link, a path outside the folder or an unknown file fails
              the install before anything is written.
            </p>
          </Section>

          <Section id="limits" title="Limits">
            <Table
              head={['Item', 'Limit']}
              rows={[
                [<C>extension.toml</C>, '64 KB'],
                ['Each theme file', '256 KB'],
                [<C>extension.wasm</C>, '50 MB'],
                [<C>name</C>, '60 characters'],
                [<C>description</C>, '500 characters'],
              ]}
            />
            <p className="pt-4">
              Stuck, or found something the docs don't cover? Read the{' '}
              <a href={`${SDK_REPO}#readme`} className="text-accent hover:underline">full README</a>, or the source of{' '}
              <a href="https://github.com/chimeramutate/portix-kubernetes" className="text-accent hover:underline">Kubernetes</a> and{' '}
              <a href="https://github.com/chimeramutate/portix-api-client" className="text-accent hover:underline">API Client</a>{' '}
              for real extensions.
            </p>
          </Section>
        </article>
      </div>
    </Shell>
  );
}
