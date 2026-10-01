import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

import { publishedPosts, visiblePostSlugs } from "./support/post-expectations";

test("paginates posts with the next and previous buttons", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const posts = page.locator("main ul li article");
  await expect(posts).toHaveCount(10);
  const expectedFirstPage = publishedPosts.slice(0, 10).map(({ slug }) => slug);
  const expectedSecondPage = publishedPosts.slice(10, 20).map(({ slug }) => slug);
  await expect.poll(() => visiblePostSlugs(page)).toEqual(expectedFirstPage);
  const firstPageSlugs = await visiblePostSlugs(page);

  const pagination = page.getByRole("navigation", { name: "pagination" }).first();
  const previous = pagination.getByRole("link", { name: "Go to previous page" });
  const next = pagination.getByRole("link", { name: "Go to next page" });

  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await next.click();

  await expect(page).toHaveURL(/\/\?page=2$/);
  await expect(posts).toHaveCount(10);
  await expect(previous).toHaveAttribute("aria-disabled", "false");
  await expect.poll(() => visiblePostSlugs(page)).toEqual(expectedSecondPage);
  const secondPageSlugs = await visiblePostSlugs(page);
  expect(secondPageSlugs).not.toEqual(firstPageSlugs);

  await previous.click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => visiblePostSlugs(page)).toEqual(expectedFirstPage);
  await testInfo.attach("page-slices", {
    body: JSON.stringify(
      {
        expectedFirstPage,
        firstPageSlugs,
        expectedSecondPage,
        secondPageSlugs,
        restoredSlugs: await visiblePostSlugs(page),
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
});

test("marks the current page as active when opened directly", async ({ page }) => {
  await page.goto("/?page=2");

  await expect(page).toHaveURL(/\/\?page=2$/);
  const activePage = page
    .getByRole("navigation", { name: "pagination" })
    .first()
    .locator('a[data-active="true"]');
  await expect(activePage).toHaveText("2");
  await expect
    .poll(() => visiblePostSlugs(page))
    .toEqual(publishedPosts.slice(10, 20).map(({ slug }) => slug));
});

test("preserves a free search word and category with the expected articles across pages", async ({
  page,
}, testInfo) => {
  const word = "Python";
  const category = "Tech";
  const query = `${word} c:${category}`;
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("Search...").fill(word);
  await expect(page).toHaveURL(/\?q=Python$/);
  await page.getByRole("radio", { name: /^Tech / }).click();

  const manifest = JSON.parse(
    readFileSync(
      new URL("../.svelte-kit/output/client/.vite/manifest.json", import.meta.url),
      "utf8",
    ),
  );
  const clientPath: string = manifest[".pagefind-client/pagefind.js"].file;
  const searchSlugs = await page.evaluate(
    async ({ word, clientPath }) => {
      const indexUrl = new URL(`/${clientPath}`, location.href).href;
      const index: import("vite-plugin-pagefind/types").Pagefind = await import(indexUrl);
      await index.options({ basePath: "/pagefind/" });
      await index.init();
      const result = await index.search(word);
      return Promise.all(result.results.map(async (result) => (await result.data()).meta.slug));
    },
    { word, clientPath },
  );
  const publicSlugs = publishedPosts.map(({ slug }) => slug);
  for (const slug of searchSlugs) expect(publicSlugs).toContain(slug);
  const categorySlugs = publishedPosts
    .filter((post) => post.category === category)
    .map(({ slug }) => slug);
  const expectedSlugs = searchSlugs.filter((slug) => categorySlugs.includes(slug));
  expect(expectedSlugs.length).toBeGreaterThan(10);
  const expectedFirstPage = expectedSlugs.slice(0, 10);
  const expectedSecondPage = expectedSlugs.slice(10, 20);
  expect(expectedSecondPage).not.toEqual(expectedFirstPage);

  const pagination = page.getByRole("navigation", { name: "pagination" }).first();
  const snapshots = [];
  for (const currentPage of [1, 2, 1]) {
    await expect
      .poll(() => {
        const url = new URL(page.url());
        return {
          pathname: url.pathname,
          query: url.searchParams.get("q"),
          page: url.searchParams.get("page"),
        };
      })
      .toEqual({ pathname: "/", query, page: currentPage === 1 ? null : "2" });
    await expect(page.getByPlaceholder("Search...")).toHaveValue(word);
    await expect(page.getByRole("radio", { name: /^Tech / })).toBeChecked();
    const expectedPage = currentPage === 1 ? expectedFirstPage : expectedSecondPage;
    await expect.poll(() => visiblePostSlugs(page)).toEqual(expectedPage);
    await expect(page.locator("main article [data-slot='row-category']")).toHaveText(
      expectedPage.map(() => category),
    );
    snapshots.push({
      page: currentPage,
      url: page.url(),
      expected: expectedPage,
      actual: await visiblePostSlugs(page),
    });
    if (snapshots.length === 1)
      await pagination.getByRole("link", { name: "Go to next page" }).click();
    if (snapshots.length === 2)
      await pagination.getByRole("link", { name: "Go to previous page" }).click();
  }
  await testInfo.attach("search-category-page-slices", {
    body: JSON.stringify({ word, category, searchSlugs, expectedSlugs, snapshots }, null, 2),
    contentType: "application/json",
  });
});
