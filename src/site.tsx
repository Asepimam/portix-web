// What every page shares: the header, the footer and code blocks.
import { useState, type ReactNode } from 'react';
import { REPO } from './release';

export const GITHUB = `https://github.com/${REPO}`;
export const SDK_REPO = 'https://github.com/chimeramutate/portix-extension';

export type Page = 'home' | 'extensions' | 'docs';

const NAV: { href: string; label: string; page?: Page; wide?: boolean }[] = [
  { href: '/#features', label: 'Features', wide: true },
  { href: '/extensions/', label: 'Extensions', page: 'extensions' },
  { href: '/docs/', label: 'Docs', page: 'docs' },
  { href: '/#download', label: 'Download' },
  { href: GITHUB, label: 'GitHub', wide: true },
];

export function Header({ page }: { page: Page }) {
  return (
    <header className="sticky top-0 z-20 border-b border-ink-600/60 bg-ink-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5 font-semibold text-white">
          <img src="/portix-icon.png" alt="" className="h-7 w-7" />
          Portix
        </a>
        <nav className="flex items-center gap-5 text-sm sm:gap-7">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              aria-current={n.page === page ? 'page' : undefined}
              className={`${n.wide ? 'hidden sm:inline' : ''} ${n.page === page ? 'text-white' : 'hover:text-white'}`}
            >
              {n.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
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

export function Footer() {
  return (
    <footer className="border-t border-ink-600/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-slate-500 sm:px-6 md:grid-cols-[1fr_2fr]">
        <div>
          <p>&copy; {new Date().getFullYear()} Portix. Open source under Apache-2.0.</p>
          <p className="mt-2">
            The source is on{' '}
            <a href={GITHUB} className="text-slate-300 hover:text-white">GitHub</a>.
          </p>
          <p className="mt-2">
            <a href="/extensions/" className="text-slate-300 hover:text-white">Extensions</a>
            {' · '}
            <a href="/docs/" className="text-slate-300 hover:text-white">Build an extension</a>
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

export function Shell({ page, children }: { page: Page; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <Header page={page} />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

/** A block of code or commands, with a button that copies it. */
export function Code({ children, label }: { children: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(children).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div className="group relative mt-3 min-w-0 rounded-md border border-ink-600 bg-ink-950">
      {label && (
        <div className="border-b border-ink-600 px-4 py-1.5 font-mono text-[11px] text-slate-500">{label}</div>
      )}
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-300">{children}</pre>
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 rounded border border-ink-600 bg-ink-900 px-2 py-0.5 text-[11px] text-slate-400 opacity-0 transition hover:text-white focus:opacity-100 group-hover:opacity-100"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

/** Inline code. */
export function C({ children }: { children: ReactNode }) {
  return <code className="rounded bg-ink-800 px-1 py-0.5 font-mono text-[0.85em] text-slate-200">{children}</code>;
}
