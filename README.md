# Loccle Docs

English documentation for the [Loccle Rust SDK](https://crates.io/crates/loccle), [Loccle CLI](https://github.com/digitalmedika/loccle-cli), and [Loccle Desktop](https://github.com/digitalmedika/loccle-desktop). Astro generates static HTML, a search index, a sitemap, and a robots file. Fonts and illustrations are served locally.

## Development

Use Node.js 22.23.4 or newer. The site was tested with Node.js 24.

```sh
npm ci
npm run dev
```

Run `npm run verify` to check types, build the static site, and validate internal links, search destinations, and SEO metadata. Use `npm run check` for Astro and TypeScript diagnostics alone. The docs build does not require a Rust toolchain, neighboring repositories, or API keys.

## Content

- Edit the guides in `src/docs/`. Each Markdown file needs a unique `description` and may override its navigation label with `title`.
- Register new pages in `src/lib/navigation.ts`. The array order sets the sidebar and previous/next navigation.
- Use level-two headings for in-page navigation and section search. The homepage example uses the first Rust block from `src/docs/quickstart.md`.
- Keep version badges in `src/components/Home.astro` consistent with published releases. Label capabilities that only exist in the source tree.
- The animated illustration lives in `src/components/Stack.astro`. The shared theme and responsive rules are in `src/styles/site.css`.

## Production

Set `SITE_URL` to the final public origin before building. The fallback `https://docs.loccle.dev` is a placeholder used for canonical links, social metadata, robots, and sitemap URLs. The site assumes deployment at the root of the domain.

```sh
SITE_URL=https://docs.example.com npm run build
npm run preview
```

Serve the contents of `dist/` over HTTPS. Configure the host to return `404.html` with HTTP status 404 for missing paths. The search index works without a backend.
