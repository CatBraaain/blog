import { expect, test } from "@playwright/test";

import { publishedPosts, visiblePostSlugs } from "./support/post-expectations";

test("shows search input, filters and the first page of posts", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await expect(page).toHaveTitle(`Home | CatBraaain's Blog`);
  await expect(page.getByPlaceholder("Search...")).toBeVisible();
  await expect(page.getByRole("radio", { name: /^Tech / })).toBeVisible();
  await expect(page.getByRole("radio", { name: /^Life / })).toBeVisible();
  await expect(page.getByRole("radio", { name: /^Python / })).toBeVisible();

  const posts = page.locator("main ul li article");
  await expect(posts).toHaveCount(10);

  const expectedPosts = publishedPosts.slice(0, 10);
  const expectedSlugs = expectedPosts.map(({ slug }) => slug);
  await expect.poll(() => visiblePostSlugs(page)).toEqual(expectedSlugs);
  for (const [index, post] of expectedPosts.entries()) {
    const card = posts.nth(index);
    await expect(card.locator("h2 a")).toHaveText(post.title);
    await expect(card.locator("h2 a")).toHaveAttribute("href", `/posts/${post.slug}`);
    await expect(card.locator("time")).toHaveAttribute("datetime", post.createdAt.toISOString());
    await expect(card.locator('[data-slot="row-category"]')).toHaveText(post.category);
    await expect(card.locator('[data-slot="row-tags"] > span:not([aria-hidden])')).toHaveText(
      post.tags,
    );
  }
  await testInfo.attach("published-first-page", {
    body: JSON.stringify({ expectedSlugs, actualSlugs: await visiblePostSlugs(page) }, null, 2),
    contentType: "application/json",
  });
});
