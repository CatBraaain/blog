import { describe, expect, it, vi } from "vitest";

import { postMetas, postModules } from "./post-module";

vi.mock("$content/2026-06-26_17-51-01.md", async () => {
  const { postMetaSchema } = await import("./post-meta");
  return {
    default: () => {},
    meta: postMetaSchema.parse({
      title: "Newer public article in the later filename",
      category: "Tech",
      createdAt: new Date("2098-12-01T00:00:00Z"),
      updatedAt: new Date("2098-12-01T00:00:00Z"),
    }),
  };
});

vi.mock("$content/2026-06-16_21-39-45.md", async () => {
  const { postMetaSchema } = await import("./post-meta");
  return {
    default: () => {},
    meta: postMetaSchema.parse({
      title: "Newest draft article",
      category: "Tech",
      isDraft: true,
      createdAt: new Date("2099-01-01T00:00:00Z"),
      updatedAt: new Date("2099-01-01T00:00:00Z"),
    }),
  };
});

vi.mock("$content/2026-06-13_16-20-52.md", async () => {
  const { postMetaSchema } = await import("./post-meta");
  return {
    default: () => {},
    meta: postMetaSchema.parse({
      title: "Older public article in the earlier filename",
      category: "Tech",
      createdAt: new Date("2098-01-01T00:00:00Z"),
      updatedAt: new Date("2098-01-01T00:00:00Z"),
    }),
  };
});

describe("published post metadata", () => {
  it("excludes drafts through the real eager glob and filter path", () => {
    expect(postModules.some(({ meta }) => meta.slug === "20990101000000" && meta.isDraft)).toBe(
      true,
    );
    expect(postMetas.map(({ slug }) => slug)).not.toContain("20990101000000");
    expect(postMetas.every(({ isDraft }) => !isDraft)).toBe(true);
  });

  it("sorts by created date rather than filename order through the real metadata path", () => {
    const inputSlugs = postModules.map(({ meta }) => meta.slug);
    expect(inputSlugs.indexOf("20980101000000")).toBeLessThan(inputSlugs.indexOf("20981201000000"));
    const slugs = postMetas.map(({ slug }) => slug);
    expect(slugs.slice(0, 2)).toEqual(["20981201000000", "20980101000000"]);
    const expectedSlugs = postModules
      .map(({ meta }) => meta)
      .filter(({ isDraft }) => !isDraft)
      .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(({ slug }) => slug);
    expect(slugs).toEqual(expectedSlugs);
  });
});
