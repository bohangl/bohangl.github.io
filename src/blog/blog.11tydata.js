import { readFileSync } from "node:fs";

export default {
  layout: "post.njk",
  lang: "en",
  eleventyComputed: {
    labels: ({ category, tags = [] }) => [...new Set([category.toLowerCase() + "s", ...tags])],
    permalink: data => data.draft ? false : `/blog/${data.page.fileSlug}/`,
    eleventyExcludeFromCollections: data => Boolean(data.draft),
    minutes: data => {
      const body = readFileSync(data.page.inputPath, "utf8").replace(/^---[\s\S]*?\n---/, "");
      const words = body.match(/[\p{Script=Han}]|[a-zA-Z0-9]+/gu) ?? [];
      return Math.max(1, Math.ceil(words.length / 210));
    }
  }
};
