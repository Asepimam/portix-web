import { useEffect, useMemo, useState } from 'react';
import { Code, Shell } from '../site';
import { STORE_REPO, matches } from '../store';
import { ExtensionRow } from '../extensions';
import { useExtensions } from '../useExtensions';

export default function ExtensionsPage() {
  const { list, failed } = useExtensions();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<string | null>(null);

  // Every "provides" value in the list, for the filter chips.
  const kinds = useMemo(() => [...new Set(list?.flatMap((e) => e.provides) ?? [])].sort(), [list]);
  const shown = list?.filter((e) => matches(e, query) && (!kind || e.provides.includes(kind))) ?? [];

  // A link to /extensions/#id: the rows exist only once the list has loaded.
  useEffect(() => {
    if (list && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [list]);

  return (
    <Shell page="extensions">
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Extensions</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-400">
            Tools and terminal themes for Portix. This is the same list as the Store inside the app, and each extension
            runs sandboxed with only the access you accept.
          </p>
          <p className="mt-4 text-sm text-slate-500">
            Want to make one?{' '}
            <a href="/docs/" className="text-accent hover:underline">Read how to build an extension</a>.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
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
            <div className="flex flex-wrap gap-2 text-sm" role="group" aria-label="Filter by what it adds">
              {[null, ...kinds].map((k) => (
                <button
                  key={k ?? 'all'}
                  type="button"
                  onClick={() => setKind(k)}
                  aria-pressed={kind === k}
                  className={`rounded-full border px-3 py-1 ${
                    kind === k ? 'border-accent bg-accent/10 text-accent' : 'border-ink-600 text-slate-400 hover:text-white'
                  }`}
                >
                  {k ?? 'All'}
                </button>
              ))}
            </div>
          </div>

          {failed ? (
            <p className="mt-8 text-slate-400">
              The list could not be loaded. It is also on{' '}
              <a href={STORE_REPO} className="text-accent hover:underline">GitHub</a>.
            </p>
          ) : !list ? (
            <p className="mt-8 text-slate-400">Loading the Store…</p>
          ) : shown.length === 0 ? (
            <p className="mt-8 text-slate-400">No extension matches. Try another word or filter.</p>
          ) : (
            <>
              <p className="mt-6 text-sm text-slate-500">
                {shown.length} of {list.length} extension{list.length === 1 ? '' : 's'}
              </p>
              <ul className="mt-3 divide-y divide-ink-600 rounded-lg border border-ink-600 bg-ink-900">
                {shown.map((e) => (
                  <ExtensionRow key={e.id} e={e} />
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="min-w-0 space-y-8 text-sm leading-relaxed text-slate-400 lg:sticky lg:top-24 lg:self-start">
          <div>
            <h2 className="font-semibold text-white">Install from Portix</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5">
              <li>Open <span className="text-slate-200">Extensions</span> in the rail.</li>
              <li>Find it in the Store and click <span className="text-slate-200">Install</span>.</li>
              <li>Read what it asks to do, then accept.</li>
            </ol>
          </div>
          <div>
            <h2 className="font-semibold text-white">Install a downloaded package</h2>
            <p className="mt-3">Check the file against its SHA-256, then unpack it into a folder of its own:</p>
            <Code>{`shasum -a 256 name.tar.gz
mkdir name
tar -xzf name.tar.gz -C name`}</Code>
            <p className="mt-2 text-xs text-slate-500">
              On Windows: <code className="font-mono">certutil -hashfile name.tar.gz SHA256</code>; tar comes with Windows 10 and 11.
            </p>
            <p className="mt-3">
              In Portix, open Extensions, choose <span className="text-slate-200">Install dev extension</span> and pick
              that folder.
            </p>
          </div>
          <div className="rounded-lg border border-ink-600 bg-ink-900 p-4">
            <h2 className="font-semibold text-white">List yours here</h2>
            <p className="mt-2">
              The Store reads <a href={STORE_REPO} className="text-accent hover:underline">portix-extensions</a>. Open a pull
              request with your entry.
            </p>
            <a href="/docs/#publish" className="mt-3 inline-block text-accent hover:underline">How to publish →</a>
          </div>
        </aside>
      </section>
    </Shell>
  );
}
