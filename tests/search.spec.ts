import { expect, test } from "@playwright/test";

const POST_TITLE = "タスクスケジューラからPycharmのPythonファイルを実行する";

test("filters posts by a search word", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("Search...").fill("Pycharm");

  await expect(page).toHaveURL(/\/\?q=Pycharm$/);

  const posts = page.locator("main ul li article");
  await expect(posts.filter({ hasText: POST_TITLE })).toHaveCount(1, { timeout: 15000 });
});

test("shows the empty state when filters match nothing", async ({ page }) => {
  // Every "Tech"-only tag (e.g. Python) is absent from the Life category,
  // so this client-side filter combination yields zero posts.
  await page.goto(`/?q=${encodeURIComponent("c:Life t:Python")}`);

  await expect(page.getByText("No articles found", { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await expect(
    page.getByText("Oops! No articles found. Try another search.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("main article[data-slot='post-card']")).toHaveCount(0);
});

test("filters posts by category", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("radio", { name: /^Tech / }).click();

  await expect(page).toHaveURL(/\/\?q=c:Tech$/);

  const category = page.locator("main ul li article").first().locator('[data-slot="row-category"]');
  await expect(category).toHaveText("Tech", { timeout: 15000 });
});

test("filters posts by tag", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("radio", { name: /^Python / }).click();

  await expect(page).toHaveURL(/\/\?q=t:Python$/);

  const tags = page.locator("main ul li article").first().locator('[data-slot="row-tags"]');
  await expect(tags).toContainText("Python", { timeout: 15000 });
});
