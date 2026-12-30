import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { load } from "cheerio";

const origin = JSON.parse(readFileSync("src/_data/site.json", "utf8")).url;
const file = path => "dist" + decodeURIComponent(path) + (path.endsWith("/") ? "index.html" : "");
const read = path => readFileSync(file(path), "utf8");
const xml = path => load(read(path), { xml: true });
const sitemap = xml("/sitemap.xml");
const urls = sitemap("url > loc").map((_, el) => sitemap(el).text()).get();
const expected = readdirSync("dist", { recursive: true })
  .filter(f => f.endsWith("index.html")).map(f => origin + "/" + f.slice(0, -10));

test("All published pages are in the sitemap and readable without JavaScript", () => {
  assert.deepEqual([...urls].sort(), expected.sort());
  assert.match(read("/robots.txt"), /User-agent: \*\s+Allow: \//);
  assert.ok(read("/robots.txt").includes("Sitemap: " + origin + "/sitemap.xml"));
  for (const url of urls) {
    const $ = load(read(new URL(url).pathname));
    assert.equal($("link[rel=canonical]").attr("href"), url);
    assert.equal($("main h1").length, 1, url);
    assert.ok($("main").text().trim(), url);
    assert.ok($("title").text() && $("meta[name=description]").attr("content"), url);
    assert.doesNotMatch($("meta[name=robots]").attr("content") || "", /noindex/i);
    $('script[type="application/ld+json"]').each((_, el) => JSON.parse($(el).text()));
    $("a[href],link[href],img[src],script[src]").each((_, el) => {
      const href = $(el).attr("href") || $(el).attr("src");
      const target = new URL(href, url);
      if (target.origin === origin) assert.ok(existsSync(file(target.pathname)), url + " -> " + href);
    });
  }
});

test("The homepage declares a square PNG favicon and serves a root ICO fallback", () => {
  const $ = load(read("/"));
  const icon = $('head link[rel="icon"][type="image/png"]');
  assert.equal(icon.attr("href"), "/favicon.png");
  const png = readFileSync(file("/favicon.png"));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  assert.ok(width === height && width > 48);
  assert.equal(icon.attr("sizes"), `${width}x${height}`);
  const ico = readFileSync(file("/favicon.ico"));
  assert.equal(ico.subarray(0, 4).toString("hex"), "00000100");
  assert.ok(ico.readUInt16LE(4) > 0);
});

test("RSS, homepage and archive match the published articles", () => {
  const posts = urls.filter(url => url.startsWith(origin + "/blog/") && url !== origin + "/blog/");
  const feed = xml("/feed.xml");
  const links = feed("item > link").map((_, el) => feed(el).text()).get();
  assert.deepEqual([...links].sort(), [...posts].sort());
  for (const path of ["/blog/", "/"]) {
    const $ = load(read(path));
    const listed = $(".posts a").map((_, el) => origin + $(el).attr("href")).get();
    assert.deepEqual(listed, path === "/" ? links.slice(0, 3) : links);
    assert.equal($(".posts").length, posts.length ? 1 : 0);
    assert.equal($(path === "/" ? ".latest" : "#filters").length, posts.length ? 1 : 0);
  }
  for (const url of posts) {
    const $ = load(read(new URL(url).pathname));
    assert.ok($("article .prose").text().trim(), url);
    const labels = $(".post-tag").map((_, el) => $(el).text()).get();
    assert.match(labels[0], /^(experiments|thoughts)$/);
    assert.deepEqual(labels, [...new Set(labels)]);
    const archive = load(read("/blog/"));
    const row = archive(`.posts a[href="${new URL(url).pathname}"]`);
    assert.deepEqual(row.find(".post-tag").map((_, el) => archive(el).text()).get(), labels);
    $(".post-tag").each((i, el) => {
      const target = new URL($(el).attr("href"), origin);
      assert.equal(target.pathname, "/blog/");
      assert.equal(target.searchParams.get("tag"), labels[i]);
    });
    assert.equal(JSON.parse($('script[type="application/ld+json"]').text()).headline, $("h1").text());
  }
});

test("About stays brief and omits the detailed résumé and contact links", () => {
  const about = load(read("/about/"));
  assert.equal(about("main #experience, main #projects, main #skills, main details, main .social, a[href^='mailto:']").length, 0);
  assert.equal(about('main a[href="/blog/"]').length, 1);
  assert.doesNotMatch(read("/"), /"worksFor"/);
});

test("Error pages stay out of search", () => {
  assert.equal(load(read("/404.html"))("meta[name=robots]").attr("content"), "noindex");
});
