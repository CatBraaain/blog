import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { Page } from "@playwright/test";
import matter from "gray-matter";

const contentDirectory = fileURLToPath(new URL("../../content/", import.meta.url));

export const publishedPosts = readdirSync(contentDirectory)
  .filter((filename) => filename.endsWith(".md"))
  .map((filename) => {
    const meta = matter(readFileSync(`${contentDirectory}/${filename}`, "utf8")).data;
    const localCreatedAt = new Date(meta.createdAt);
    return {
      slug: localCreatedAt.toISOString().replaceAll(/\D/g, "").slice(0, 14),
      title: meta.title as string,
      category: meta.category as string,
      tags: (meta.tags ?? []) as string[],
      isDraft: (meta.isDraft ?? false) as boolean,
      createdAt: new Date(localCreatedAt.getTime() - 9 * 60 * 60 * 1000),
    };
  })
  .filter(({ isDraft }) => !isDraft)
  .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

export async function visiblePostSlugs(page: Page): Promise<string[]> {
  return page
    .locator("main li[data-post]")
    .evaluateAll((rows) => rows.map((row) => row.getAttribute("data-post")!));
}
