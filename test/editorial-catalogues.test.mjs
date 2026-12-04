import assert from "node:assert/strict";
import test from "node:test";
import { mediaItems } from "../src/data/editorial-media.js";
import { projects } from "../src/data/projects.js";

function assertSafeHttpsUrl(value, label) {
  let parsed;
  try { parsed = new URL(value); }
  catch { assert.fail(label + ": URL must be absolute and parseable"); }
  assert.equal(parsed.protocol, "https:", label + ": HTTPS is required");
  assert.ok(parsed.hostname.includes("."), label + ": hostname is required");
  assert.equal(parsed.username, "", label + ": URL credentials are not allowed");
  assert.equal(parsed.password, "", label + ": URL credentials are not allowed");
}
import { articles } from "../src/data/editorial-articles.js";
import { libraryCategories, libraryItems } from "../src/data/editorial-library.js";

function assertUniqueIds(items, label) {
  const ids = items.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length, label + " IDs must be unique");
}

function assertExternalSources(items, label) {
  for (const item of items) {
    assert.ok(item.title && item.title.trim().length > 3, label + ": title required");
    const description = item.summary || item.description;
    assert.ok(description?.trim().length > 20, label + ": useful description required for " + item.id);
    assert.ok(item.url?.startsWith("https://"), label + ": HTTPS source required for " + item.id);
    assertSafeHttpsUrl(item.url, label + " " + item.id);
  }
}

test("TALQERIN Media contains exactly 100 curated items across all three formats", () => {
  assert.equal(mediaItems.length, 100);
  assertUniqueIds(mediaItems, "Media");
  assertExternalSources(mediaItems, "Media");
  assert.equal(mediaItems.filter((item) => item.format === "video").length, 40);
  assert.equal(mediaItems.filter((item) => item.format === "audio").length, 25);
  assert.equal(mediaItems.filter((item) => item.format === "visual").length, 35);
  assert.ok(mediaItems.every((item) => item.series && item.tags?.length));
});

test("TALQERIN Articles contains exactly 100 original Uzbek editorial notes", () => {
  assert.equal(articles.length, 100);
  assertUniqueIds(articles, "Articles");
  assertExternalSources(articles, "Articles");
  for (const article of articles) {
    assert.equal(article.author, "TALQERIN / Tahliliy qayd");
    assert.ok(article.publisher, "Original publisher required for " + article.id);
    assert.ok(article.topicLabel, "Topic label required for " + article.id);
    assert.ok(article.publishedAt);
    assert.ok(article.readingTime > 0);
  }
  assert.equal(articles.filter((item) => item.topic === "technology").length, 30);
  assert.equal(articles.filter((item) => item.topic === "education").length, 25);
  assert.equal(articles.filter((item) => item.topic === "analysis").length, 25);
  assert.equal(articles.filter((item) => item.topic === "ideas").length, 20);
});

test("TALQERIN Library contains exactly 100 resources across ten categories", () => {
  assert.equal(libraryItems.length, 100);
  assertUniqueIds(libraryItems, "Library");
  assertExternalSources(libraryItems, "Library");
  assert.equal(libraryCategories.length, 10);
  for (const category of libraryCategories) {
    assert.equal(libraryItems.filter((item) => item.category === category.id).length, 10, category.id + " category should have ten items");
  }
  assert.ok(libraryItems.every((item) => item.publisher && item.resourceType && item.language && item.level && item.access));
});

test("editorial catalogues remain three distinct content models", () => {
  assert.notEqual(mediaItems[0].format, undefined);
  assert.notEqual(articles[0].topic, undefined);
  assert.notEqual(libraryItems[0].resourceType, undefined);
  assert.ok(!("publisher" in mediaItems[0]) || mediaItems[0].series);
  assert.ok(articles.every((item) => item.contentType === "Original qisqa tahliliy qayd"));
  assert.ok(libraryItems.every((item) => item.provenance === "Asl nashriyot yoki loyiha sahifasi"));
});

test("TALQERIN Lab keeps all 50 original project briefs linked to safe external references", () => {
  assert.equal(projects.length, 50);
  assertUniqueIds(projects, "Projects");
  assert.equal(projects.filter((project) => project.startup).length, 12);
  assert.equal(projects.filter((project) => !project.startup).length, 38);
  for (const project of projects) {
    assert.ok(project.title?.trim().length > 3, "Project title required for " + project.id);
    assert.ok(project.goal?.trim().length > 20, "Project brief required for " + project.id);
    assert.ok(Array.isArray(project.steps) && project.steps.length >= 3, "Actionable steps required for " + project.id);
    assert.ok(project.test?.trim().length > 10, "Acceptance test required for " + project.id);
    assert.ok(project.reference?.name, "Reference name required for " + project.id);
    assert.ok(project.reference?.summary?.trim().length > 20, "Reference summary required for " + project.id);
    assertSafeHttpsUrl(project.reference.url, "Project " + project.id + " reference");
  }
});
