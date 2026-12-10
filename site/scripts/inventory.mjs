// Lists everything on the GitHub wiki that the new site has to give a home: every page, every anchor a link can point
// to, every code block, every paragraph and table cell, every place the current Awaitility version is written out, and
// every link to a wiki page. verify.mjs checks the move map and, later, the site against this list.
//
//   git clone https://github.com/awaitility/awaitility.wiki.git /tmp/wiki
//   npm run inventory -- /tmp/wiki 4.4.0 ../_posts/*.md /path/to/awaitility/README.md
//
// (from site/, writes data/wiki-inventory.json). The second argument is the version the wiki documents today, the one
// update_wiki.sh would replace on a release. The files after it are other places that link to the wiki, such as the
// old site's posts and the library's README. Their links are listed too, so verify.mjs can check that each one still
// lands somewhere.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import GithubSlugger from "github-slugger";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";

const parser = unified().use(remarkParse).use(remarkGfm);

// <a name="specifications"></a> or <a id="x"> in the page's HTML. GitHub keeps both as link targets.
const explicitAnchor = /<a\s(?:[^>]*\s)?(?:name|id)\s*=\s*["']([^"']+)["']/gi;

export const codeBlockHash = (code) => createHash("sha256").update(code.trim()).digest("hex").slice(0, 16);

// Text is compared without its markup and with all runs of white space as one space, so a moved paragraph matches
// even when its links point somewhere new.
export const normalizeText = (text) => text.replace(/\s+/g, " ").trim();
export const textHash = (text) => createHash("sha256").update(normalizeText(text)).digest("hex").slice(0, 16);

// A link to a wiki page: relative ("Usage#defaults", "Usage-(Legacy)", "#fields") or absolute, also from when the
// project lived under jayway. Returns the page (null for the page the link is on) and the anchor, or null when the
// link goes somewhere else.
const absoluteWikiLink = /^https?:\/\/github\.com\/(?:awaitility|jayway)\/awaitility\/wiki(?:\/([^#?]*))?(?:#(.*))?$/i;
export function wikiLinkTarget(url, { relative = true } = {}) {
    const absolute = url.match(absoluteWikiLink);
    let page;
    let anchor;
    if (absolute) {
        page = absolute[1] || "Home";
        anchor = absolute[2] ?? null;
    } else if (relative && !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith("/") && !url.startsWith("//")) {
        const hash = url.indexOf("#");
        page = hash === -1 ? url : url.slice(0, hash);
        anchor = hash === -1 ? null : url.slice(hash + 1);
        if (page === "") page = null;
    } else {
        return null;
    }
    const decode = (value) => (value ? decodeURIComponent(value) : value);
    return { page: decode(page), anchor: decode(anchor) || null };
}

const htmlHref = /<a\s(?:[^>]*\s)?href\s*=\s*["']([^"']+)["']/gi;

// Every link in a Markdown text that points to the wiki. On the wiki itself relative links are wiki links too.
export function wikiLinks(markdown, { relative = true } = {}) {
    const links = [];
    const add = (url, node) => {
        const target = wikiLinkTarget(url, { relative });
        if (target) links.push({ line: node.position.start.line, ...target });
    };
    visit(parser.parse(markdown), (node) => {
        if (node.type === "link" || node.type === "definition") add(node.url, node);
        else if (node.type === "html") for (const [, url] of node.value.matchAll(htmlHref)) add(url, node);
    });
    return links;
}

// Where a version string sits decides what the move does with it: code and URLs follow the version, text is history.
function versionHits(tree, version) {
    const hits = [];
    const add = (kind, node, value) => {
        if (value?.includes(version)) hits.push({ line: node.position.start.line, kind });
    };
    visit(tree, (node) => {
        if (node.type === "code" || node.type === "inlineCode") add("code", node, node.value);
        else if (node.type === "text") add("text", node, node.value);
        else if (node.type === "html") add("html", node, node.value);
        else if (node.type === "link" || node.type === "image" || node.type === "definition") add("url", node, node.url);
    });
    return hits;
}

// The ids GitHub gives a page's headings: the heading's text, without HTML, through GitHub's own slug rules. A second
// heading with the same text gets -1, a third -2.
export function inventoryPage(markdown, version) {
    const tree = parser.parse(markdown);
    const slugger = new GithubSlugger();
    const anchors = [];
    const codeBlocks = [];
    const textBlocks = [];
    const addText = (node) => {
        const text = normalizeText(toString(node, { includeHtml: false }));
        if (text) textBlocks.push({ line: node.position.start.line, hash: textHash(text), text: text.slice(0, 60) });
    };
    visit(tree, (node) => {
        if (node.type === "paragraph" || node.type === "tableCell") addText(node);
        else if (node.type === "heading") {
            const text = toString(node, { includeHtml: false }).trim();
            anchors.push({ id: slugger.slug(text), text, depth: node.depth, line: node.position.start.line });
        } else if (node.type === "html" && !node.value.trimStart().startsWith("<!--")) {
            for (const [, id] of node.value.matchAll(explicitAnchor)) {
                anchors.push({ id, text: null, depth: null, line: node.position.start.line });
            }
        } else if (node.type === "code") {
            codeBlocks.push({ line: node.position.start.line, lang: node.lang ?? null, hash: codeBlockHash(node.value) });
        }
    });
    return { anchors, codeBlocks, textBlocks, links: wikiLinks(markdown), versionHits: version ? versionHits(tree, version) : [] };
}

export function inventory(wikiDir, version, linkingFiles = []) {
    // GitHub wikis also take other markups and folders. This wiki uses neither, and the inventory would miss them.
    const others = readdirSync(wikiDir).filter((name) => name !== ".git" && !name.endsWith(".md"));
    if (others.length > 0) throw new Error(`The inventory only reads Markdown pages, and the wiki also has ${others.join(", ")}`);
    const pages = {};
    for (const file of readdirSync(wikiDir).filter((name) => name.endsWith(".md")).sort()) {
        pages[file.slice(0, -".md".length)] = inventoryPage(readFileSync(join(wikiDir, file), "utf8"), version);
    }
    const wikiSha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: wikiDir, encoding: "utf8" }).trim();
    // Links from outside the wiki, by file name: the old site's posts and the library's README.
    const outsideLinks = {};
    for (const file of linkingFiles) {
        const links = wikiLinks(readFileSync(file, "utf8"), { relative: false });
        if (links.length > 0) outsideLinks[basename(file)] = links;
    }
    return { wikiSha, version, pages, outsideLinks };
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    const [wikiDir, version, ...linkingFiles] = process.argv.slice(2);
    if (!wikiDir || !version) {
        console.error("Usage: npm run inventory -- <wiki clone> <version the wiki documents, such as 4.4.0> [files that link to the wiki]");
        process.exit(1);
    }
    const out = join(dirname(fileURLToPath(import.meta.url)), "../data/wiki-inventory.json");
    writeFileSync(out, `${JSON.stringify(inventory(wikiDir, version, linkingFiles), null, 2)}\n`);
    console.log(`Wrote ${out}`);
}
