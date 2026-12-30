import MarkdownIt from "markdown-it";
import { rmSync } from "node:fs";

export default function (config) {
  // Clear stale output when an article becomes a draft or changes URL.
  config.on("eleventy.before", ({ runMode }) => {
    if (runMode === "build") rmSync("dist", { force: true, recursive: true });
  });
  config.addShortcode("year", () => String(new Date().getUTCFullYear()));
  config.setLibrary("md", new MarkdownIt({ html: true, typographer: true }));
  config.addPassthroughCopy({ "src/assets/*.{css,js,webp,svg,jpg,jpeg,png,avif,gif,pdf}": "assets" });
  config.addPassthroughCopy("src/favicon.{png,ico}");
  config.addPassthroughCopy("src/google3005585c3cef02cb.html");
  config.addPassthroughCopy({ "node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2": "assets/dm-sans.woff2" });
  config.addPassthroughCopy({ "node_modules/@fontsource-variable/dm-sans/LICENSE": "assets/dm-sans-license.txt" });
  config.addFilter("iso", date => new Date(date).toISOString().slice(0, 10));
  config.addFilter("displayDate", date => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }));
  config.addFilter("rssDate", date => new Date(date).toUTCString());
  config.addFilter("firstThree", posts => posts.slice(0, 3));
  config.addFilter("json", obj => JSON.stringify(obj).replaceAll("<", "\\u003c"));
  config.addCollection("posts", api => api.getFilteredByGlob("src/blog/*.md")
    .filter(item => !item.data.draft)
    .sort((a, b) => b.date - a.date || a.fileSlug.localeCompare(b.fileSlug)));
  return {
    dir: { input: "src", output: "dist" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: false
  };
}
