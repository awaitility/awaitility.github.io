import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import starlightLinksValidator from "starlight-links-validator";
import starlightLlmActions from "starlight-llm-actions";
import remarkVersion from "./src/plugins/remark-version.mjs";

const usage = (page) => `docs/usage/${page}`;

const sidebar = [
    { label: "Start", items: ["docs", "docs/getting-started"] },
    {
        label: "Writing awaits",
        items: [
            "docs/usage",
            ...["basics", "assertions", "timeouts", "exceptions", "threads", "polling", "defaults", "listeners", "fail-fast", "android", "pitfalls"].map(usage),
        ],
    },
    { label: "Languages", items: ["docs/kotlin", "docs/groovy", "docs/scala"] },
    {
        label: "Reference",
        items: [
            { label: "Javadoc", link: "https://javadoc.io/doc/org.awaitility/awaitility", attrs: { target: "_blank" } },
            { label: "Change log", link: "https://github.com/awaitility/awaitility/blob/master/changelog.txt", attrs: { target: "_blank" } },
            { label: "Release notes", link: "/release-notes/" },
            { label: "News", link: "/news/" },
            "docs/legacy/usage",
        ],
    },
    { label: "Release notes", collapsed: true, items: [{ autogenerate: { directory: "release-notes" } }] },
];

export default defineConfig({
    site: "https://www.awaitility.org",
    markdown: { processor: unified({ remarkPlugins: [remarkVersion] }) },
    // Built CSS and JS keep the same file name from one deploy to the next. GitHub Pages lets a browser keep a page for
    // ten minutes, and a page it kept from before a deploy would otherwise ask for a hashed file the deploy removed, and
    // show without its styles.
    vite: {
        build: {
            rollupOptions: {
                output: {
                    entryFileNames: "_astro/[name].js",
                    chunkFileNames: "_astro/[name].js",
                    assetFileNames: "_astro/[name][extname]",
                },
            },
        },
    },
    integrations: [
        starlight({
            title: "Awaitility",
            description: "A Java DSL for testing asynchronous systems.",
            // The hand is mid grey, so it gets a lighter copy on a dark page.
            logo: { light: "./src/assets/hand.png", dark: "./src/assets/hand-dark.png", alt: "Awaitility" },
            favicon: "/favicon.png",
            social: [{ icon: "github", label: "GitHub", href: "https://github.com/awaitility/awaitility" }],
            editLink: { baseUrl: "https://github.com/awaitility/awaitility.github.io/edit/master/site/" },
            customCss: [
                "@fontsource-variable/space-grotesk",
                "@fontsource-variable/source-sans-3",
                "@fontsource-variable/jetbrains-mono",
                "./src/styles/theme.css",
            ],
            // Code sits on warm graphite in both themes, like the landing page's panels.
            expressiveCode: {
                themes: ["vesper", "vesper"],
                useStarlightDarkModeSwitch: false,
                styleOverrides: {
                    borderRadius: "10px",
                    borderColor: "#2e2826",
                    codeBackground: "#1c1817",
                    codeFontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
                    frames: {
                        editorTabBarBackground: "#151211",
                        editorActiveTabBackground: "#1c1817",
                        terminalTitlebarBackground: "#151211",
                        terminalBackground: "#1c1817",
                        frameBoxShadowCssValue: "none",
                    },
                },
            },
            sidebar,
            plugins: [
                // The news pages and the landing page are Astro pages rather than Starlight content, so the validator
                // can't see them.
                starlightLinksValidator({ exclude: ["/", "/news/", "/news/**/*"], errorOnLocalLinks: false }),
                starlightLlmActions({ renderMarkdown: "simple", linkAlternate: true }),
            ],
        }),
    ],
});
