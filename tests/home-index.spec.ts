import { expect, test } from "@playwright/test";

import { publishedPosts, visiblePostSlugs } from "./support/post-expectations";

const VIEWPORT_WIDTHS = [375, 767, 768, 1280];
const POST_TITLE = "タスクスケジューラからPycharmのPythonファイルを実行する";

for (const width of VIEWPORT_WIDTHS) {
  for (const colorScheme of ["dark", "light"] as const) {
    test(`renders the production index contract at ${width}px in ${colorScheme} mode`, async ({
      browser,
      baseURL,
    }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 1000 },
        colorScheme,
      });
      const page = await context.newPage();
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      const isInitiallyDark = await page
        .locator("html")
        .evaluate((html) => html.classList.contains("dark"));
      if (isInitiallyDark !== (colorScheme === "dark")) {
        await page.locator("header button").click();
      }

      await expect
        .poll(() => page.locator("html").evaluate((html) => html.classList.contains("dark")))
        .toBe(colorScheme === "dark");
      const frame = page.locator(".max-w-5xl");
      const search = page.getByRole("region", { name: "検索" });
      const index = page.getByRole("region", { name: "記事一覧" });
      const posts = page.locator("main ul li article[data-slot='post-card']");
      await expect(posts).toHaveCount(10);
      await expect
        .poll(() => visiblePostSlugs(page))
        .toEqual(publishedPosts.slice(0, 10).map(({ slug }) => slug));

      const expectedFrameWidth = Math.min(width, 1024);
      const expectedContentWidth = expectedFrameWidth - 40;
      const expectedSearchWidth = width < 768 ? expectedContentWidth : 240;
      const expectedIndexWidth =
        width < 768 ? expectedContentWidth : expectedContentWidth - 240 - 20;
      expect((await frame.boundingBox())?.width).toBe(expectedFrameWidth);
      expect((await search.boundingBox())?.width).toBe(expectedSearchWidth);
      expect((await index.boundingBox())?.width).toBe(expectedIndexWidth);
      await expect(index.getByRole("list").filter({ has: page.getByRole("article") })).toHaveCSS(
        "row-gap",
        "16px",
      );

      const cardMetrics = await posts.evaluateAll((cards) =>
        cards.map((card) => {
          const title = card.querySelector("h2 a")!;
          const heading = title.closest("h2")!;
          const date = card.querySelector("time")!.parentElement!;
          const classification = card.querySelector(".index-classification")!;
          const cardStyle = getComputedStyle(card);
          const titleStyle = getComputedStyle(title);
          const listWidth = card.parentElement!.parentElement!.getBoundingClientRect().width;
          const rect = (element: Element) => {
            const { x, y, width, height, bottom } = element.getBoundingClientRect();
            return { x, y, width, height, bottom, centerY: y + height / 2 };
          };

          return {
            card: rect(card),
            title: rect(title),
            heading: rect(heading),
            date: rect(date),
            classification: rect(classification),
            listWidth,
            titleText: title.textContent,
            href: title.getAttribute("href"),
            dateText: card.querySelector("time")!.textContent?.trim(),
            category: card.querySelector('[data-slot="row-category"]')?.textContent?.trim(),
            tags: card.querySelector('[data-slot="row-tags"]')?.textContent?.trim(),
            images: card.querySelectorAll("img").length,
            excerpts: card.querySelectorAll("p").length,
            cardStyles: {
              padding: cardStyle.padding,
              borderRadius: cardStyle.borderRadius,
              borderWidth: cardStyle.borderTopWidth,
              hasVisibleShadow:
                cardStyle.boxShadow !== "none" &&
                cardStyle.boxShadow
                  .replaceAll("rgba(0, 0, 0, 0) 0px 0px 0px 0px", "")
                  .replaceAll(", ", "") !== "",
            },
            titleStyles: {
              fontSize: titleStyle.fontSize,
              lineHeight: titleStyle.lineHeight,
              fontWeight: titleStyle.fontWeight,
              whiteSpace: titleStyle.whiteSpace,
              overflowWrap: titleStyle.overflowWrap,
              textOverflow: titleStyle.textOverflow,
            },
          };
        }),
      );

      expect(cardMetrics[0].card.width).toBe(expectedIndexWidth);
      for (const [indexInPage, metrics] of cardMetrics.entries()) {
        expect(metrics.cardStyles).toEqual({
          padding: "16px",
          borderRadius: "10px",
          borderWidth: "0px",
          hasVisibleShadow: false,
        });
        expect(metrics.titleStyles).toEqual({
          fontSize: "20px",
          lineHeight: "28px",
          fontWeight: "600",
          whiteSpace: "normal",
          overflowWrap: "anywhere",
          textOverflow: "clip",
        });
        expect(metrics.href).toMatch(/^\/posts\//);
        expect(metrics.titleText).toBeTruthy();
        expect(metrics.dateText).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(metrics.date.width).toBe(96);
        expect(metrics.category).toBeTruthy();
        expect(metrics.images).toBe(0);
        expect(metrics.excerpts).toBe(0);
        expect(metrics.heading.centerY).toBeCloseTo(metrics.date.centerY, 0);
        expect(metrics.title.width).toBeLessThanOrEqual(metrics.heading.width);
        expect(metrics.listWidth).toBe(expectedIndexWidth);
        if (metrics.listWidth >= 448) {
          expect(metrics.classification.centerY).toBeCloseTo(metrics.heading.centerY, 0);
        } else {
          expect(metrics.classification.y).toBeGreaterThanOrEqual(metrics.date.bottom);
        }
        if (indexInPage > 0) {
          expect(metrics.card.y - cardMetrics[indexInPage - 1].card.bottom).toBe(16);
          expect(metrics.date.x).toBe(cardMetrics[0].date.x);
        }
      }

      const firstCard = posts.first();
      const firstTitle = firstCard.locator("h2 a");
      const initialDateX = (await firstCard.locator("time").locator("..").boundingBox())!.x;
      await firstTitle.evaluate((title) => {
        title.textContent = "Short title";
      });
      const shortTitleDateX = (await firstCard.locator("time").locator("..").boundingBox())!.x;
      await firstTitle.evaluate((title) => {
        title.textContent =
          "A deliberately long English title used to verify that the date column remains aligned independently of title length";
      });
      const longTitleDateX = (await firstCard.locator("time").locator("..").boundingBox())!.x;
      expect(shortTitleDateX).toBe(initialDateX);
      expect(longTitleDateX).toBe(initialDateX);

      await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > viewport) {
          throw new Error(
            `Horizontal overflow: ${document.documentElement.scrollWidth}px > ${viewport}px`,
          );
        }
      });
      await page.reload();
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      await context.close();
    });
  }
}

test("keeps the loading shell until the real search results are ready", async ({ page }) => {
  let releaseIndex!: () => void;
  const indexGate = new Promise<void>((resolve) => {
    releaseIndex = resolve;
  });
  await page.route("**/pagefind/**", async (route) => {
    await indexGate;
    await route.continue();
  });

  await page.goto("/?q=" + encodeURIComponent("スケジューラからPycharm"));
  const shell = page.locator("main .skeleton");
  await expect(shell).toBeVisible();
  await expect(shell.locator("article[data-slot='post-card']")).toHaveCount(10);
  releaseIndex();
  await expect(shell).toHaveCount(0, { timeout: 15000 });
  await expect(page.locator("main ul li article")).toHaveCount(1);
  await expect(page.locator("main h2 a")).toHaveText(POST_TITLE);
});

test("search result titles open details and browser back restores the search", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("Search...").fill("Pycharm");
  await expect(page).toHaveURL(/\/\?q=Pycharm$/);

  const result = page.locator("main ul li article").filter({ hasText: POST_TITLE });
  await expect(result).toHaveCount(1, { timeout: 15000 });
  await expect(result.locator("p")).toHaveCount(0);
  await result.locator("h2 a").click();
  await expect(page).toHaveURL(/\/posts\/20201002113048$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(POST_TITLE);

  await page.goBack();
  await expect(page).toHaveURL(/\/\?q=Pycharm$/);
  await expect(page.getByPlaceholder("Search...")).toHaveValue("Pycharm");
  await expect(page.locator("main ul li article").filter({ hasText: POST_TITLE })).toHaveCount(1);
});
