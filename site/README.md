# The new awaitility.org

This folder will hold the new www.awaitility.org, an Astro Starlight site, and the docs that move here from the [GitHub wiki](https://github.com/awaitility/awaitility/wiki). It isn't live. The live site is still the Jekyll site in the repository root, and `_config.yml` keeps this folder out of it.

For now it holds the checks that make sure nothing is lost in the move. You need Node 22 or later.

```bash
cd site
npm install
npm test
npm run verify
```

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
