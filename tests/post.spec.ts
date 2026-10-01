import { expect, test } from "@playwright/test";

const POST_SLUG = "20201002113048";
const POST_TITLE = "タスクスケジューラからPycharmのPythonファイルを実行する";

test("renders the post page for a known post", async ({ page }) => {
  await page.goto(`/posts/${POST_SLUG}`);

  await expect(page).toHaveTitle(`${POST_TITLE} | CatBraaain's Blog`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(POST_TITLE);

  const article = page.locator("article");
  const metaBelt = article.locator('[data-slot="meta-belt"]');
  await expect(metaBelt).toContainText("Tech");
  await expect(metaBelt).toContainText("Python");
  await expect(article.locator(".mt-4").locator("p").first()).toBeVisible();
});
