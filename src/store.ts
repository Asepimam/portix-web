// The extension list is the Store's own: extensions.json in portix-extensions,
// the same file the app reads.

export const STORE_INDEX = 'https://raw.githubusercontent.com/chimeramutate/portix-extensions/main/extensions.json';
export const STORE_REPO = 'https://github.com/chimeramutate/portix-extensions';

export type Extension = {
  id: string;
  name: string;
  version: string;
  description: string;
  authors: string[];
  repository?: string;
  download: string;
  sha256: string;
  size: number;
  provides: string[];
  /** The oldest Portix it works in. */
  min_portix?: string;
};

export async function storeExtensions(): Promise<Extension[]> {
  const res = await fetch(STORE_INDEX);
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const index = await res.json();
  return (index.extensions ?? []) as Extension[];
}

/** Every word of the query appears in the name, id, description, authors or what it provides. */
export function matches(e: Extension, query: string): boolean {
  const text = [e.name, e.id, e.description, ...e.authors, ...e.provides].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => text.includes(w));
}

/** Links come from a file others edit: only https ones are followed. */
export function httpsOnly(url: string | undefined): string | undefined {
  return url && url.startsWith('https://') ? url : undefined;
}

export function fileName(url: string): string {
  return url.split('/').pop() ?? url;
}

export function kilobytes(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024)} KB`;
}
