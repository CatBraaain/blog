import type { PostMeta } from "$lib/post-meta";
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";

import IndexPost from "./IndexPost.svelte";

const postMeta: PostMeta = {
  title: "A long article title that wraps naturally while preserving the complete link text",
  description: "OMITTED_DESCRIPTION",
  excerpt: "OMITTED_EXCERPT",
  image: "https://example.test/OMITTED_IMAGE.png",
  category: "Tech",
  tags: ["Python", "Windows"],
  createdAt: new Date("2024-05-01T10:30:00+09:00"),
  updatedAt: new Date("2024-06-15T08:00:00+09:00"),
  isDraft: false,
  slug: "20240501103000",
};

describe("IndexPost", () => {
  it("renders the title, slug link, created date, category, and every tag only", () => {
    const html = render(IndexPost, { props: { postMeta } }).body;

    expect(html).toMatch(/<h2\b/);
    expect(html).toContain(postMeta.title);
    expect(html).toContain('href="/posts/20240501103000"');
    expect(html).toContain('<time datetime="2024-05-01T01:30:00.000Z">');
    expect(html).toContain("2024-05-01");
    expect(html).toContain("Tech");
    expect(html).toContain("Python");
    expect(html).toContain("Windows");
    expect(html).not.toContain("OMITTED_DESCRIPTION");
    expect(html).not.toContain("OMITTED_EXCERPT");
    expect(html).not.toContain("OMITTED_IMAGE");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("2024-06-15");
  });

  it("omits the tags container when an article has no tags", () => {
    const html = render(IndexPost, {
      props: { postMeta: { ...postMeta, tags: [] } },
    }).body;

    expect(html).not.toContain('data-slot="row-tags"');
  });
});
