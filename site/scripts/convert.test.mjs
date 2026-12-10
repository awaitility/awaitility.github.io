import assert from "node:assert/strict";
import { test } from "node:test";
import { keepsVersions, renderPieces, resolveWikiLink, splitPage, VERSION_TOKEN } from "./convert.mjs";

const moveMap = {
    pages: {
        Usage: {
            address: "/docs/usage/",
            anchors: {
                contents: "/docs/usage/",
                examples: "/docs/usage/examples/",
                "example-1---json": "/docs/usage/examples/#example-1---json",
                ssl: "/docs/usage/ssl/",
                specifications: "/docs/usage/examples/#example-1---json",
            },
        },
        GettingStarted: { address: "/docs/getting-started/", anchors: {} },
        ReleaseNotes70: { address: "/release-notes/7-0/", anchors: {} },
        How_to_release: { address: "https://github.com/awaitility/awaitility/blob/master/RELEASING.md", anchors: {} },
        Downloads: { address: "/docs/getting-started/#downloads", redirectOnly: "replaced by hand", anchors: {} },
        _Sidebar: { skip: "navigation" },
    },
};
const version = "4.4.0";
const convert = (markdown, page = "Usage") => {
    const byPath = new Map();
    for (const piece of splitPage(markdown, { page, moveMap, version })) byPath.set(piece.path, [...(byPath.get(piece.path) ?? []), piece]);
    return Object.fromEntries([...byPath].map(([path, pieces]) => [path, renderPieces(pieces)]));
};

test("wiki links of every form point to the new addresses", () => {
    assert.equal(resolveWikiLink("#ssl", "Usage", moveMap), "/docs/usage/ssl/");
    assert.equal(resolveWikiLink("Usage#ssl", "GettingStarted", moveMap), "/docs/usage/ssl/");
    assert.equal(resolveWikiLink("usage", "GettingStarted", moveMap), "/docs/usage/");
    assert.equal(resolveWikiLink("https://github.com/awaitility/awaitility/wiki/Usage#ssl", "Kotlin", moveMap), "/docs/usage/ssl/");
    assert.equal(resolveWikiLink("https://github.com/awaitility/awaitility/wiki", "Kotlin", moveMap), "/docs/");
    assert.equal(resolveWikiLink("How_to_release", "Usage", moveMap), moveMap.pages.How_to_release.address);
});

test("a link to an anchor the wiki doesn't have goes to the page", () => {
    assert.equal(resolveWikiLink("Usage#Specification_Re-use", "Kotlin", moveMap), "/docs/usage/");
});

test("other links are left alone", () => {
    assert.equal(resolveWikiLink("https://example.com/Usage", "Usage", moveMap), null);
    assert.equal(resolveWikiLink("mailto:x@example.com", "Usage", moveMap), null);
    assert.equal(resolveWikiLink("_Sidebar", "Usage", moveMap), null);
});

test("a page is cut at its headings, and the title heading and table of contents are dropped", () => {
    const pages = convert("Intro.\n\n# Contents\n1. [Examples](#examples)\n\n# Examples\n\n## Example 1 - JSON ##\n\nSee [SSL](#ssl).\n\n## SSL\n\nText.\n");
    assert.deepEqual(Object.keys(pages), ["/docs/usage/", "/docs/usage/examples/", "/docs/usage/ssl/"]);
    assert.equal(pages["/docs/usage/"], "Intro.\n");
    assert.equal(pages["/docs/usage/examples/"], "## Example 1 - JSON\n\nSee [SSL](/docs/usage/ssl/).\n");
    assert.equal(pages["/docs/usage/ssl/"], "Text.\n");
});

test("an anchor inside a heading goes on its own line, so the heading keeps its id", () => {
    const pages = convert('# Examples\n\n## <a name="specifications"></a> Example 1 - JSON\n\nText.\n');
    assert.equal(pages["/docs/usage/examples/"], '<a id="specifications"></a>\n\n## Example 1 - JSON\n\nText.\n');
});

test("the version becomes the placeholder in code and link URLs, not in text", () => {
    const markdown = `# Examples\n\nAs of Awaitility ${version}, see [javadoc](https://javadoc.io/rest-assured/${version}/x.html) and \`rest-assured:${version}\`.\n\n\`\`\`xml\n<version>${version}</version>\n\`\`\`\n`;
    const page = convert(markdown)["/docs/usage/examples/"];
    assert.ok(page.includes(`As of Awaitility ${version},`));
    assert.ok(page.includes(`https://javadoc.io/rest-assured/${VERSION_TOKEN}/x.html`));
    assert.ok(page.includes(`\`rest-assured:${VERSION_TOKEN}\``));
    assert.ok(page.includes(`<version>${VERSION_TOKEN}</version>`));
});

test("release notes, old news, the release how-to and the legacy guide keep the versions they name", () => {
    for (const page of ["ReleaseNotes70", "Release-Notes", "Release-Notes-4.0.0", "OldNews", "How_to_release", "Usage-(Legacy)"]) assert.ok(keepsVersions(page), page);
    for (const page of ["Usage", "Getting_started", "Kotlin"]) assert.ok(!keepsVersions(page), page);
    const page = convert(`Use \`rest-assured:${version}\`.\n`, "ReleaseNotes70")["/release-notes/7-0/"];
    assert.equal(page, `Use \`rest-assured:${version}\`.\n`);
});

test("a code fence indented by a space keeps its indentation", () => {
    const page = convert("# Examples\n\n ```java\n given();\n```\n")["/docs/usage/examples/"];
    assert.equal(page, " ```java\n given();\n```\n");
});

test("links from when the project lived under jayway point to the new addresses", () => {
    assert.equal(resolveWikiLink("https://github.com/jayway/awaitility/wiki/Usage#ssl", "OldNews", moveMap), "/docs/usage/ssl/");
});

test("a link to an anchor the wiki lost goes to the address of its alias", () => {
    const map = { ...moveMap, aliases: { Usage: { Example_8_old: "/docs/usage/examples/#example-1---json" } } };
    assert.equal(resolveWikiLink("Usage#Example_8_old", "OldNews", map), "/docs/usage/examples/#example-1---json");
});

test("a page name with escaped parentheses is the same page", () => {
    const map = { pages: { ...moveMap.pages, "Usage-(Legacy)": { address: "/docs/legacy/usage/", anchors: {} } } };
    assert.equal(resolveWikiLink("Usage-%28Legacy%29", "Usage", map), "/docs/legacy/usage/");
    assert.equal(resolveWikiLink("Usage-(Legacy)", "Usage", map), "/docs/legacy/usage/");
});

test("links to a page that only redirects still point to its address", () => {
    assert.equal(resolveWikiLink("Downloads", "Getting_started", moveMap), "/docs/getting-started/#downloads");
});

test("the headings after a title heading move up on their own, so they don't end up under the sections before it", () => {
    const map = { pages: { Usage: { address: "/docs/usage/", anchors: { imports: "/docs/usage/basics/#imports", examples: "/docs/usage/basics/", simple: "/docs/usage/basics/#simple" } } } };
    const pieces = splitPage("# Imports\n\nText.\n\n# Examples\n\n## Simple\n\nMore.\n", { page: "Usage", moveMap: map, version });
    assert.equal(renderPieces(pieces.filter(({ path }) => path === "/docs/usage/basics/")), "## Imports\n\nText.\n\n## Simple\n\nMore.\n");
});
