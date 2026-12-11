# The new awaitility.org

This folder holds the new www.awaitility.org, an [Astro Starlight](https://starlight.astro.build) site, with the docs that moved here from the [GitHub wiki](https://github.com/awaitility/awaitility/wiki). It isn't live yet. The live site is still the Jekyll site in the repository root, and `_config.yml` keeps this folder out of it.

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

`.github/workflows/deploy-site.yml` builds the site, runs `npm run check` and publishes `dist/` to GitHub Pages. For now it only runs when started by hand; its header says how to go live and how to roll back.

The site keeps every address the old Jekyll site served. `/intro`, `/who` and the `.html` forms are small pages in `public/` that point to where the content moved, and the front page keeps the old section ids. `npm run check-links` fails if one goes missing, if a link points to a page that isn't built, or if `CNAME` no longer names www.awaitility.org.

## The move from the wiki

`scripts/convert.mjs` wrote the docs pages from a clone of the wiki at commit `26d65a6`. It cuts each wiki page at its headings, puts each part on the page that `data/move-map.json` names, points wiki links to the new addresses and writes the current version as `%AWAITILITY_VERSION%` in code and link URLs. The text is otherwise copied as it is.

A few things were edited by hand after converting: the Downloads section of Getting started points to Maven Central instead of Bintray, the Polling page shows the poll timelines, the usage guide points to thread safety, the basics page starts with lambdas instead of `Callable` methods, and sections were added for features the wiki never covered (logging, default exception handling, `forever()`, `untilFalse`, Java modules and more of the Kotlin DSL). Running `convert` again would undo those, so check `git diff` after it. Before the wiki pages are replaced by stubs, wiki edits are picked up like this:

```bash
git clone https://github.com/awaitility/awaitility.wiki.git /tmp/wiki
npm run sync-check -- /tmp/wiki   # lists wiki pages changed since the move
npm run convert -- /tmp/wiki
npm run check
```

After converting, set each converted page's `sha` in `data/move-map.json` to the wiki commit you converted from, so `sync-check` starts from there.

## Replace the wiki pages with stubs

GitHub wikis can't redirect, so once the site is live each wiki page is replaced by a stub. A stub keeps every heading and `<a name>` anchor of the page, plus the aliases in `data/move-map.json`, so old links still land on the right heading, and each heading links to its new address. The sidebar and footer point to the site.

Do this only after the site is live over HTTPS and `RELEASING.md` is on master in the awaitility repository, because the `How_to_release` stub links to it.

```bash
git clone https://github.com/awaitility/awaitility.wiki.git /tmp/wiki
npm run sync-check -- /tmp/wiki   # nothing may have changed since the move
npm run wiki-stubs -- /tmp/wiki
cd /tmp/wiki && git diff          # check the stubs, then commit and push
```

Push `Usage.md` first, since most links point to it, then the rest. After that, consider turning off public editing of the wiki in the repository settings, so the stubs stay as they are.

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
