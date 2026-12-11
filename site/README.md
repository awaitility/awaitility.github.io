# www.awaitility.org

This folder holds www.awaitility.org, an [Astro Starlight](https://starlight.astro.build) site, with the docs that moved here from the [GitHub wiki](https://github.com/awaitility/awaitility/wiki).

## Run it locally

You need Node 22.23.4 or later.

```bash
cd site
npm install
npm run dev       # http://localhost:4321, reloads as you edit
npm run check     # tests the scripts, builds the site into dist/, checks links, old addresses and CNAME, and
                  # that every wiki page, anchor, code block and paragraph has a place on it
npm run preview   # serves dist/ at http://localhost:4321
```

The build fails on a broken internal link.

## Where things are

* `src/pages/index.astro` is the landing page. Its sections keep the ids of the old one-page site (`#intro`, `#news`, `#release-notes`, `#docs`, `#documentation`, `#who`), so old links still land on the right section.
* `src/content/docs/` holds the docs and release notes, one Markdown or MDX file per page. The sidebar is in `astro.config.mjs`.
* `src/content/news/` holds one file per news item. `/news/` lists them all and the landing page shows the latest three.
* `src/version.mjs` holds the current version. Write `%AWAITILITY_VERSION%` in a docs page and the build puts the version in.
* `src/components/Dependency.astro` shows the Maven and Gradle dependency for a module, and `src/components/PollTimeline.astro` draws how Awaitility polls, on the landing page and the Polling page.
* `src/styles/theme.css` and the `expressiveCode` settings in `astro.config.mjs` give the docs the same colours as the landing page: the crimson of the logo, on warm paper, with code on warm graphite.

## Deploy

`.github/workflows/deploy-site.yml` builds the site, runs `npm run check` and publishes `dist/` to GitHub Pages on every push to `master`. You can also start it by hand from the Actions tab.

The site keeps every address the old Jekyll site served. `/intro`, `/who` and the `.html` forms are small pages in `public/` that point to where the content moved, and the front page keeps the old section ids. `npm run check-links` fails if one goes missing, if a link points to a page that isn't built, or if `CNAME` no longer names www.awaitility.org.

## The move from the wiki

The docs moved here from the wiki in December 2026, and the wiki pages were replaced by stubs that link here. The scripts below did the move. They're kept as a record and for the checks in `npm run check`. Don't convert again: the wiki pages are stubs, and `convert` refuses them. Edit the docs in `src/content/docs/`.

`scripts/convert.mjs` wrote the docs pages from a clone of the wiki at commit `26d65a6`. It cut each wiki page at its headings, put each part on the page that `data/move-map.json` names, pointed wiki links to the new addresses and wrote the current version as `%AWAITILITY_VERSION%` in code and link URLs. Many pages were edited by hand after that, for example to start with modern Java, to drop duplicate examples and to add features the wiki never covered.

`scripts/wiki-stubs.mjs` wrote the stubs. A stub keeps every heading and `<a name>` anchor of the page, plus the aliases in `data/move-map.json`, so old links still land on the right heading, and each heading links to its new address. The sidebar and footer point to the site.

## What's here

* `data/wiki-inventory.json` lists every wiki page, every anchor a link can point to (each heading, with the id GitHub gives it, and each `<a name>`), every code block, paragraph and table cell, every place the current version is written out, and every link to a wiki page. Links from the old site's posts and the library's README are listed too. `scripts/inventory.mjs` writes it from a clone of the wiki.
* `data/move-map.json` gives every wiki page and anchor its new address, and records the wiki commit each page was moved from. `aliases` gives an address to anchors that links still use but the wiki no longer has, such as `Usage#duration`. `textExceptions` and `codeExceptions` list the wiki text and code that the site changed on purpose, with the reason.
* `data/old-addresses.json` lists every address the old Jekyll site served, and the section ids on its front page. `npm run check-links` checks that the site still serves them.
* `scripts/verify.mjs` fails if a wiki page or anchor has no new address, or if a link to the wiki points to an anchor that has neither an address nor an alias. It also reports every wiki code block, paragraph and table cell that isn't on the site yet and, once the site is built, every new address that doesn't exist. With `--strict` it fails on those too.
