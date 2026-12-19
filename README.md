# portix-web

The website for [Portix](https://github.com/chimeramutate/portix-desktop). Downloads come from the latest GitHub release of portix-desktop.

Three pages, each its own HTML entry so any static host serves them:

- `/`: the home page (`index.html`, `src/App.tsx`)
- `/extensions/`: every extension in the Store (`src/pages/ExtensionsPage.tsx`)
- `/docs/`: how to build an extension (`src/pages/DocsPage.tsx`), from the portix-extension README

```sh
pnpm install
pnpm dev
pnpm build
```
