# The new awaitility.org

This folder will hold the new www.awaitility.org, an [Astro Starlight](https://starlight.astro.build) site, and the docs that move here from the [GitHub wiki](https://github.com/awaitility/awaitility/wiki). It isn't live. The live site is still the Jekyll site in the repository root, and `_config.yml` keeps this folder out of it.

## Run it locally

You need Node 22.23.4 or later.

```bash
cd site
npm install
npm run dev       # http://localhost:4321, reloads as you edit
npm run check     # tests the scripts, builds the site into dist/ and runs the move checks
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

## What's here

* `data/wiki-inventory.json` lists every wiki page, every anchor a link can point to (each heading, with the id GitHub gives it, and each `<a name>`), every code block, paragraph and table cell, every place the current version is written out, and every link to a wiki page. Links from the old site's posts and the library's README are listed too. `scripts/inventory.mjs` writes it from a clone of the wiki.
* `data/move-map.json` gives every wiki page and anchor its new address, and records the wiki commit each page was moved from. `aliases` gives an address to anchors that links still use but the wiki no longer has, such as `Usage#duration`. `textExceptions` lists the wiki text that doesn't move as it is, with the reason.
* `data/old-addresses.json` lists every address the Jekyll site serves today, and the anchors on its front page. `scripts/old-addresses.mjs` writes it from a build of the Jekyll site. The new site must serve all of them before it replaces the old one.
* `scripts/verify.mjs` fails if a wiki page or anchor has no new address, or if a link to the wiki points to an anchor that has neither an address nor an alias. It also reports every wiki code block, paragraph and table cell that isn't on the site yet and, once the site is built, every new address that doesn't exist. With `--strict` it fails on those too.

## Update the inventory

```bash
git clone https://github.com/awaitility/awaitility.wiki.git /tmp/wiki
npm run inventory -- /tmp/wiki 4.4.0 ../_posts/*.md /path/to/awaitility/README.md
npm run verify
```

The second argument is the version the wiki documents. The files after it are other places that link to the wiki. If `verify` then reports an anchor without a new address, a heading was added or renamed on the wiki. Add it to `data/move-map.json`.

## Update the old addresses

From the repository root:

```bash
BUNDLE_GEMFILE=.github/jekyll/Gemfile bundle install
BUNDLE_GEMFILE=.github/jekyll/Gemfile bundle exec jekyll build -d /tmp/old-site
cd site
npm run old-addresses -- /tmp/old-site
```

`combo.css` and `site.js` are left out on purpose. They are the old page's own style and script, and nothing outside it links to them.
