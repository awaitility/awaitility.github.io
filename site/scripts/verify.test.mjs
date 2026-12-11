import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkLinks, checkMap, checkSite, checkText } from "./verify.mjs";
import { textHash } from "./inventory.mjs";

const inventory = {
    pages: {
        Usage: { anchors: [{ id: "ssl" }, { id: "cookies" }, { id: "cookies-1" }] },
        _Sidebar: { anchors: [] },
    },
};

const moveMap = () => ({
    pages: {
        Usage: {
            sha: "abc",
            address: "/docs/usage/",
            anchors: { ssl: "/docs/usage/ssl/", cookies: "/docs/usage/request-data/#cookies", "cookies-1": "/docs/usage/verifying-responses/#cookies" },
        },
        _Sidebar: { sha: "abc", skip: "navigation" },
    },
});

test("a complete move map has no problems", () => {
    assert.deepEqual(checkMap(inventory, moveMap()), []);
});

test("a wiki anchor without a new address is a problem", () => {
    const map = moveMap();
    delete map.pages.Usage.anchors["cookies-1"];
    assert.deepEqual(checkMap(inventory, map), ["Usage#cookies-1 has no new address"]);
});

test("a wiki page without an entry is a problem", () => {
    const map = moveMap();
    delete map.pages._Sidebar;
    assert.deepEqual(checkMap(inventory, map), ["wiki page _Sidebar has no entry in the move map"]);
});

test("an entry for a page or anchor the wiki doesn't have is a problem", () => {
    const map = moveMap();
    map.pages.Usage.anchors.gone = "/docs/usage/";
    map.pages.Gone = { sha: "abc", address: "/docs/gone/", anchors: {} };
    assert.deepEqual(checkMap(inventory, map), ["the move map has Usage#gone, which the wiki doesn't", "the move map has wiki page Gone, which the wiki doesn't"]);
});

test("a page without the wiki commit it was moved from is a problem", () => {
    const map = moveMap();
    delete map.pages.Usage.sha;
    assert.deepEqual(checkMap(inventory, map), ["wiki page Usage doesn't say which wiki commit it was moved from"]);
});

test("an address must be a site path or an https URL", () => {
    const map = moveMap();
    map.pages.Usage.anchors.ssl = "docs/usage/ssl/";
    assert.deepEqual(checkMap(inventory, map), ["Usage#ssl has no new address"]);
});

function builtSite(pages) {
    const dir = mkdtempSync(join(tmpdir(), "verify-"));
    for (const [path, html] of Object.entries(pages)) {
        mkdirSync(join(dir, path), { recursive: true });
        writeFileSync(join(dir, path, "index.html"), html);
    }
    return dir;
}

test("on a built site, every new page and anchor must exist", () => {
    const dir = builtSite({
        "docs/usage": "<h1>Usage</h1>",
        "docs/usage/ssl": "<h1>SSL</h1>",
        "docs/usage/request-data": '<h2 id="cookies">Cookies</h2>',
    });
    assert.deepEqual(checkSite(dir, moveMap()), ["Usage#cookies-1 moves to /docs/usage/verifying-responses/#cookies, which isn't built"]);
});

test("a built page without the anchor is a problem", () => {
    const dir = builtSite({
        "docs/usage": "",
        "docs/usage/ssl": "",
        "docs/usage/request-data": '<h2 id="cookies">Cookies</h2>',
        "docs/usage/verifying-responses": '<h2 id="cookies-from-response" data-id="cookies">Cookies</h2>',
    });
    assert.deepEqual(checkSite(dir, moveMap()), ["Usage#cookies-1 moves to /docs/usage/verifying-responses/#cookies, which has no #cookies"]);
});

test("addresses outside the site are not checked against it", () => {
    const map = { pages: { How_to_release: { sha: "abc", address: "https://github.com/awaitility/awaitility/blob/master/RELEASING.md", anchors: {} } } };
    assert.deepEqual(checkSite(builtSite({}), map), []);
});

test("an address without a trailing slash finds the page built as a directory", () => {
    const map = { pages: { FAQ: { sha: "abc", address: "/docs/faq", anchors: { q: "/docs/faq#q" } } } };
    assert.deepEqual(checkSite(builtSite({ "docs/faq": "<h2 id='q'>Q</h2>" }), map), []);
});

test("an entry without an address is left to the map check instead of stopping the site check", () => {
    const map = { pages: { FAQ: { sha: "abc", anchors: { q: null } } } };
    assert.deepEqual(checkSite(builtSite({}), map), []);
});

test("a wiki code block missing from the site's pages is reported, with the version written as the placeholder", async () => {
    const { checkCode } = await import("./verify.mjs");
    const { codeBlockHash } = await import("./inventory.mjs");
    const inventory = {
        version: "7.0.0",
        pages: {
            Usage: { codeBlocks: [{ line: 3, hash: codeBlockHash("<version>7.0.0</version>") }, { line: 9, hash: codeBlockHash("given();") }] },
            _Sidebar: { codeBlocks: [{ line: 1, hash: codeBlockHash("skipped") }] },
        },
    };
    const map = { pages: { Usage: { address: "/docs/usage/" }, _Sidebar: { skip: "navigation" } } };
    const sources = ["```xml\n<version>%AWAITILITY_VERSION%</version>\n```\n"];
    assert.deepEqual(checkCode(inventory, map, sources), ["the code block at Usage.md:9 isn't on any page of the site"]);
});

test("a wiki code block listed in codeExceptions isn't reported", async () => {
    const { checkCode } = await import("./verify.mjs");
    const { codeBlockHash } = await import("./inventory.mjs");
    const inventory = { version: "7.0.0", pages: { Usage: { codeBlocks: [{ line: 9, hash: codeBlockHash("wrong();") }] } } };
    const map = { pages: { Usage: { address: "/docs/usage/" } }, codeExceptions: [{ page: "Usage", lines: [9, 9], reason: "fixed" }] };
    assert.deepEqual(checkCode(inventory, map, []), []);
});

const linkInventory = () => ({
    pages: {
        Usage: { anchors: [{ id: "durations" }, { id: "fields" }], links: [{ line: 3, page: null, anchor: "fields" }] },
        "Usage-(Legacy)": { anchors: [{ id: "fields" }, { id: "duration" }], links: [] },
        Getting_started: { anchors: [], links: [{ line: 1, page: "Usage", anchor: "durations" }] },
    },
    outsideLinks: { "README.md": [{ line: 9, page: "Getting_Started", anchor: null }] },
});

test("links to pages and anchors the wiki has are fine, whatever the case of the page name", () => {
    const map = { pages: {}, aliases: { Usage: { duration: "/docs/usage/timeouts/#durations" } } };
    assert.deepEqual(checkLinks(linkInventory(), map), []);
});

test("a link to an anchor the wiki lost needs an alias", () => {
    const inventory = linkInventory();
    inventory.pages.Getting_started.links.push({ line: 7, page: "Usage", anchor: "duration" });
    inventory.outsideLinks["README.md"].push({ line: 12, page: "Usage", anchor: "Example_8" });
    const map = { pages: {}, aliases: { Usage: { duration: "/docs/usage/timeouts/#durations" } } };
    assert.deepEqual(checkLinks(inventory, map), ["README.md:12 links to Usage#Example_8, which is no anchor on the wiki and has no alias"]);
});

test("a link to a page the wiki doesn't have is a problem", () => {
    const inventory = linkInventory();
    inventory.pages.Usage.links.push({ line: 5, page: "Gone", anchor: null });
    const map = { pages: {}, aliases: { Usage: { duration: "/x/" } } };
    assert.deepEqual(checkLinks(inventory, map), ["Usage.md:5 links to wiki page Gone, which the wiki doesn't have"]);
});

test("a heading only the legacy page has was once on Usage, so it needs an alias there", () => {
    assert.deepEqual(checkLinks(linkInventory(), { pages: {} }), ["Usage-(Legacy)#duration was once Usage#duration, which has no alias"]);
});

test("an alias must not shadow a real anchor and must have an address", () => {
    const map = moveMap();
    map.aliases = { Usage: { ssl: "/docs/usage/ssl/", old: "nowhere" } };
    assert.deepEqual(checkMap(inventory, map), [
        "the alias Usage#ssl is a real anchor on the wiki; give it its address under pages",
        "the alias Usage#old has no new address",
    ]);
});

test("a wiki paragraph or table cell missing from the site is reported, unless an exception with a reason covers it", () => {
    const text = (line, value) => ({ line, hash: textHash(value), text: value });
    const inventory = {
        version: "4.4.0",
        pages: {
            Usage: { textBlocks: [text(1, "Awaitility 4.4.0 waits."), text(5, "Moved as it is."), text(12, "1. Contents"), text(20, "Lost.")] },
            Home: { textBlocks: [text(1, "Menu")] },
            _Sidebar: { textBlocks: [text(1, "Skipped")] },
        },
    };
    const map = {
        pages: { Usage: { address: "/docs/usage/" }, Home: { address: "/docs/" }, _Sidebar: { skip: "navigation" } },
        textExceptions: [
            { page: "Usage", lines: [10, 15], reason: "Table of contents" },
            { page: "Home", reason: "Menu" },
        ],
    };
    const sources = ["Awaitility %AWAITILITY_VERSION% waits.\n\nMoved as [it](/x/) is.\n"];
    assert.deepEqual(checkText(inventory, map, sources), ["the text at Usage.md:20 isn't on any page of the site: Lost."]);
});

test("a text exception without a reason is a problem", () => {
    const map = { pages: {}, textExceptions: [{ page: "Home" }] };
    assert.deepEqual(checkText({ version: "4.4.0", pages: {} }, map, []), ["the text exception for Home gives no reason"]);
});

test("on a built site, an alias's address must exist too", () => {
    const map = moveMap();
    map.aliases = { Usage: { old: "/docs/usage/ssl/#gone" } };
    const dir = builtSite({
        "docs/usage": "",
        "docs/usage/ssl": "<h1>SSL</h1>",
        "docs/usage/request-data": '<h2 id="cookies">Cookies</h2>',
        "docs/usage/verifying-responses": '<h2 id="cookies">Cookies</h2>',
    });
    assert.deepEqual(checkSite(dir, map), ["Usage#old moves to /docs/usage/ssl/#gone, which has no #gone"]);
});
