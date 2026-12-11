// Checks that nothing on the wiki is lost in the move.
//
// The move map (data/move-map.json) must give every wiki page and every anchor in the inventory
// (data/wiki-inventory.json) a new address, and must not name pages or anchors the inventory doesn't have. That check
// always fails the run.
//
// Every link to the wiki, from the wiki itself, the old site and the library's README, must land on a page and anchor
// that has a new address, or on an alias in the move map. Some links point to anchors the wiki lost years ago, such
// as Usage#duration. Every heading the legacy usage page has that Usage doesn't is an alias on Usage too, because
// links from before Awaitility 4 pointed at Usage when that text lived there. These checks also always fail the run.
//
// Every code block on the moved wiki pages must also be in some page of the site, as written, apart from the version,
// which the site writes as %AWAITILITY_VERSION%. So must every paragraph and table cell, compared as text without
// markup, apart from those the move map's textExceptions list with a reason.
//
// Once the site is built (dist/), every address in the map must also exist there, page and anchor.
//
// The last two checks only report, unless you pass --strict. npm run check passes it.
//
//   npm run verify                 (from site/)
//   npm run verify -- --strict

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { toString } from "mdast-util-to-string";
import { codeBlockHash, normalizeText, textHash } from "./inventory.mjs";

import { VERSION_TOKEN } from "../src/plugins/remark-version.mjs";

export { VERSION_TOKEN };

const parser = unified().use(remarkParse).use(remarkGfm);

export function checkMap(inventory, moveMap) {
    const problems = [];
    for (const [page, { anchors }] of Object.entries(inventory.pages)) {
        const entry = moveMap.pages[page];
        if (!entry) {
            problems.push(`wiki page ${page} has no entry in the move map`);
            continue;
        }
        if (!entry.sha) problems.push(`wiki page ${page} doesn't say which wiki commit it was moved from`);
        if (entry.skip) continue;
        if (!isAddress(entry.address)) problems.push(`wiki page ${page} has no new address`);
        const mapped = entry.anchors ?? {};
        for (const { id } of anchors) {
            if (!isAddress(mapped[id])) problems.push(`${page}#${id} has no new address`);
        }
        const known = new Set(anchors.map(({ id }) => id));
        for (const id of Object.keys(mapped)) {
            if (!known.has(id)) problems.push(`the move map has ${page}#${id}, which the wiki doesn't`);
        }
    }
    for (const page of Object.keys(moveMap.pages)) {
        if (!inventory.pages[page]) problems.push(`the move map has wiki page ${page}, which the wiki doesn't`);
    }
    for (const [page, aliases] of Object.entries(moveMap.aliases ?? {})) {
        const known = new Set((inventory.pages[page]?.anchors ?? []).map(({ id }) => id));
        if (!inventory.pages[page]) problems.push(`the move map has aliases for wiki page ${page}, which the wiki doesn't`);
        for (const [id, address] of Object.entries(aliases)) {
            if (known.has(id)) problems.push(`the alias ${page}#${id} is a real anchor on the wiki; give it its address under pages`);
            if (!isAddress(address)) problems.push(`the alias ${page}#${id} has no new address`);
        }
    }
    return problems;
}

// Wiki page names are case-insensitive: wiki/Getting_Started opens Getting_started.
const pageNamed = (inventory, name) => Object.keys(inventory.pages).find((page) => page.toLowerCase() === name.toLowerCase());

export function checkLinks(inventory, moveMap) {
    const problems = [];
    const aliases = moveMap.aliases ?? {};
    const check = (from, link, onPage) => {
        const name = link.page ?? onPage;
        const page = pageNamed(inventory, name);
        if (!page) {
            problems.push(`${from} links to wiki page ${name}, which the wiki doesn't have`);
        } else if (link.anchor && !inventory.pages[page].anchors.some(({ id }) => id === link.anchor) && !aliases[page]?.[link.anchor]) {
            problems.push(`${from} links to ${page}#${link.anchor}, which is no anchor on the wiki and has no alias`);
        }
    };
    for (const [page, { links }] of Object.entries(inventory.pages)) {
        for (const link of links ?? []) check(`${page}.md:${link.line}`, link, page);
    }
    for (const [file, links] of Object.entries(inventory.outsideLinks ?? {})) {
        for (const link of links) check(`${file}:${link.line}`, link, "Home");
    }
    // The legacy page's text used to be Usage, so old links to Usage point at its headings.
    const usage = new Set((inventory.pages.Usage?.anchors ?? []).map(({ id }) => id));
    for (const { id } of inventory.pages["Usage-(Legacy)"]?.anchors ?? []) {
        if (!usage.has(id) && !aliases.Usage?.[id]) problems.push(`Usage-(Legacy)#${id} was once Usage#${id}, which has no alias`);
    }
    return [...new Set(problems)];
}

const isAddress = (value) => typeof value === "string" && (value.startsWith("/") || value.startsWith("https://"));

// "/docs/x/#y" -> dist/docs/x/index.html, and the page must have an element with id="y".
export function checkSite(siteDir, moveMap) {
    const problems = [];
    const pages = new Map();
    const read = (path) => {
        const candidates = path.endsWith("/") ? [join(path, "index.html")] : [path, `${path}.html`, join(path, "index.html")];
        const file = candidates.map((candidate) => join(siteDir, candidate)).find((file) => existsSync(file) && statSync(file).isFile());
        if (file === undefined) return null;
        if (!pages.has(file)) pages.set(file, readFileSync(file, "utf8"));
        return pages.get(file);
    };
    for (const [page, entry] of Object.entries(moveMap.pages)) {
        if (entry.skip) continue;
        const aliases = Object.entries(moveMap.aliases?.[page] ?? {});
        for (const [id, address] of [["", entry.address], ...Object.entries(entry.anchors ?? {}), ...aliases]) {
            if (typeof address !== "string" || !address.startsWith("/")) continue;
            const [path, anchor] = address.split("#");
            const html = read(path);
            const from = id ? `${page}#${id}` : page;
            if (html === null) problems.push(`${from} moves to ${address}, which isn't built`);
            else if (anchor && !hasId(html, decodeURIComponent(anchor))) problems.push(`${from} moves to ${address}, which has no #${anchor}`);
        }
    }
    return [...new Set(problems)];
}

// `sources` are the Markdown texts of the site's pages.
export function checkCode(inventory, moveMap, sources) {
    const onSite = new Set();
    for (const source of sources) {
        visit(parser.parse(source), "code", (node) => {
            onSite.add(codeBlockHash(node.value.replaceAll(VERSION_TOKEN, inventory.version)));
        });
    }
    // codeExceptions lists wiki code that was fixed on the site, such as an example that did the opposite of what its text says.
    const excepted = (page, line) =>
        (moveMap.codeExceptions ?? []).some((exception) => exception.page === page && line >= exception.lines[0] && line <= exception.lines[1]);
    const problems = [];
    for (const [page, { codeBlocks }] of Object.entries(inventory.pages)) {
        const entry = moveMap.pages[page];
        if (!entry || entry.skip || entry.redirectOnly || !entry.address?.startsWith("/")) continue;
        for (const { line, hash } of codeBlocks) {
            if (!onSite.has(hash) && !excepted(page, line)) problems.push(`the code block at ${page}.md:${line} isn't on any page of the site`);
        }
    }
    return problems;
}

export function siteSources(siteDir) {
    const files = [];
    const walk = (dir) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const path = join(dir, entry.name);
            if (entry.isDirectory()) walk(path);
            else if (/\.mdx?$/.test(entry.name)) files.push(path);
        }
    };
    walk(join(siteDir, "src/content"));
    walk(join(siteDir, "src/pages"));
    return files.map((file) => readFileSync(file, "utf8"));
}

const hasId = (html, id) => new RegExp(`\\sid=["']?${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\\s>]`).test(html);

// Each paragraph and table cell of a moved wiki page must be in the site's sources as the same text. A wiki text that
// is deliberately not moved as it is goes in the move map's textExceptions: { page, lines: [first, last], reason }.
export function checkText(inventory, moveMap, sources) {
    const onSite = new Set();
    for (const source of sources) {
        visit(parser.parse(source), (node) => {
            if (node.type === "paragraph" || node.type === "tableCell") {
                onSite.add(textHash(toString(node, { includeHtml: false }).replaceAll(VERSION_TOKEN, inventory.version)));
            }
        });
    }
    const exceptions = moveMap.textExceptions ?? [];
    const excepted = (page, line) =>
        exceptions.some((exception) => exception.page === page && (!exception.lines || (line >= exception.lines[0] && line <= exception.lines[1])));
    const problems = [];
    for (const [page, { textBlocks }] of Object.entries(inventory.pages)) {
        const entry = moveMap.pages[page];
        if (!entry || entry.skip || entry.redirectOnly || !entry.address?.startsWith("/")) continue;
        for (const { line, hash, text } of textBlocks ?? []) {
            if (!onSite.has(hash) && !excepted(page, line)) problems.push(`the text at ${page}.md:${line} isn't on any page of the site: ${text}`);
        }
    }
    for (const exception of exceptions) {
        if (!exception.reason) problems.push(`the text exception for ${exception.page} gives no reason`);
    }
    return problems;
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    const site = join(dirname(fileURLToPath(import.meta.url)), "..");
    const json = (path) => JSON.parse(readFileSync(join(site, path), "utf8"));
    const moveMap = json("data/move-map.json");
    const inventory = json("data/wiki-inventory.json");
    const strict = process.argv.includes("--strict");
    const report = strict ? console.error : console.log;

    const mapProblems = [...checkMap(inventory, moveMap), ...checkLinks(inventory, moveMap)];
    for (const problem of mapProblems) console.error(problem);

    const sources = existsSync(join(site, "src")) ? siteSources(site) : [];
    const codeProblems = checkCode(inventory, moveMap, sources);
    for (const problem of codeProblems) report(problem);
    const textProblems = checkText(inventory, moveMap, sources);
    for (const problem of textProblems) report(problem);

    const dist = join(site, "dist");
    const siteProblems = existsSync(dist) ? checkSite(dist, moveMap) : [];
    for (const problem of siteProblems) report(problem);

    if (!existsSync(dist)) report("No built site in dist/ yet, so the new addresses weren't checked.");
    if (mapProblems.length === 0) console.log("Every wiki page, anchor and link to the wiki has a new address.");
    console.log(codeProblems.length === 0 ? "Every wiki code block is on the site." : `${codeProblems.length} wiki code blocks aren't on the site yet.`);
    if (existsSync(dist)) console.log(siteProblems.length === 0 ? "Every new address exists on the built site." : `${siteProblems.length} new addresses don't exist on the built site yet.`);
    console.log(textProblems.length === 0 ? "Every wiki paragraph and table cell is on the site." : `${textProblems.length} wiki paragraphs and table cells aren't on the site yet.`);
    const unfinished = codeProblems.length > 0 || textProblems.length > 0 || siteProblems.length > 0 || !existsSync(dist);
    if (mapProblems.length > 0 || (strict && unfinished)) process.exitCode = 1;
}
