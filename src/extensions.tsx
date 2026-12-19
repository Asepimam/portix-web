// The Store's extensions, as rows on the Extensions page and cards on the home page.
import { fileName, httpsOnly, kilobytes, type Extension } from './store';

function Tags({ e }: { e: Extension }) {
  return (
    <>
      {e.provides.map((p) => (
        <span key={p} className="rounded border border-ink-600 px-2 py-0.5 text-slate-300">{p}</span>
      ))}
      {e.min_portix && (
        <span className="rounded border border-ink-600/60 px-2 py-0.5 text-slate-500">Portix {e.min_portix}+</span>
      )}
    </>
  );
}

export function ExtensionRow({ e }: { e: Extension }) {
  const download = httpsOnly(e.download);
  const source = httpsOnly(e.repository);
  return (
    <li id={e.id} className="flex scroll-mt-24 flex-col gap-4 px-4 py-5 sm:flex-row sm:items-start sm:gap-8 sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-semibold text-white">{e.name}</h3>
          <span className="text-sm text-slate-500">{e.version}</span>
          {e.authors.length > 0 && <span className="text-sm text-slate-500">by {e.authors.join(', ')}</span>}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{e.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <Tags e={e} />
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

export function ExtensionCard({ e }: { e: Extension }) {
  return (
    <a
      href={`/extensions/#${e.id}`}
      className="flex flex-col rounded-lg border border-ink-600 bg-ink-900 p-5 transition hover:border-accent/60"
    >
      <div className="flex items-baseline gap-2">
        <h3 className="font-semibold text-white">{e.name}</h3>
        <span className="text-xs text-slate-500">{e.version}</span>
      </div>
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">{e.description}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <Tags e={e} />
      </div>
    </a>
  );
}
