<script module lang="ts">
  import { CATALOG_POSTS } from "$lib/components/catalog/catalog-posts";
  import type { PostMeta } from "$lib/post-meta";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, within } from "storybook/test";

  import IndexPost from "./IndexPost.svelte";

  const { Story } = defineMeta({
    title: "Blocks/IndexPost",
    component: IndexPost,
    tags: ["autodocs"],
  });

  const longPostMeta: PostMeta = {
    ...CATALOG_POSTS[3],
    description: "OMITTED_DESCRIPTION",
    excerpt: "OMITTED_EXCERPT",
    image: "https://example.test/OMITTED_IMAGE.png",
    updatedAt: new Date("2024-06-15T08:00:00+09:00"),
  };
  const shortPostMeta: PostMeta = {
    ...CATALOG_POSTS[0],
    description: "OMITTED_DESCRIPTION",
    excerpt: "OMITTED_EXCERPT",
    image: "https://example.test/OMITTED_IMAGE.png",
  };

  const assertIndexPost = async (canvasElement: HTMLElement, postMeta: PostMeta) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole("heading", {
      level: 2,
      name: postMeta.title,
    });
    const titleLink = canvas.getByRole("link", { name: postMeta.title });

    await expect(title).toBeInTheDocument();
    await expect(titleLink).toHaveAttribute("href", `/posts/${postMeta.slug}`);
    await expect(canvasElement.querySelector("time")).toHaveAttribute(
      "datetime",
      postMeta.createdAt.toISOString(),
    );
    await expect(canvas.getByText(postMeta.category)).toBeInTheDocument();

    for (const tag of postMeta.tags) {
      await expect(canvas.getByText(tag)).toBeInTheDocument();
    }

    if (postMeta.tags.length === 0) {
      await expect(canvasElement.querySelector('[data-slot="row-tags"]')).toBeNull();
    }

    await expect(canvasElement.innerHTML).not.toContain("OMITTED_DESCRIPTION");
    await expect(canvasElement.innerHTML).not.toContain("OMITTED_EXCERPT");
    await expect(canvasElement.innerHTML).not.toContain("OMITTED_IMAGE");
    await expect(canvasElement.querySelector("img")).toBeNull();
    await expect(canvasElement.querySelectorAll("time")).toHaveLength(1);
  };
</script>

<Story
  name="Long title with multiple tags"
  asChild
  play={({ canvasElement }) => assertIndexPost(canvasElement, longPostMeta)}
>
  <div class="@container mx-auto w-full max-w-3xl p-5">
    <IndexPost postMeta={longPostMeta} />
  </div>
</Story>

<Story
  name="Short title without tags"
  asChild
  play={({ canvasElement }) => assertIndexPost(canvasElement, shortPostMeta)}
>
  <div class="@container mx-auto w-full max-w-3xl p-5">
    <IndexPost postMeta={shortPostMeta} />
  </div>
</Story>
