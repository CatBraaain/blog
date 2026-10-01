<script lang="ts">
  import Header from "$lib/components/Header.svelte";
  import IndexPost from "$lib/components/post/IndexPost.svelte";
  import Search from "$lib/components/search/Search.svelte";

  import { CATALOG_POSTS } from "./catalog-posts";
</script>

<div class="catalog-root bg-background text-foreground">
  <div class="mx-auto flex max-w-5xl flex-col gap-5 px-5 pb-5">
    <Header />
    <main class="flex flex-col gap-5 md:flex-row">
      <section class="min-w-0 w-full md:w-60 md:shrink-0" aria-label="検索">
        <Search />
      </section>
      <section class="@container min-w-0 w-full md:w-auto md:flex-1" aria-label="記事一覧">
        <ul class="m-0 flex list-none flex-col gap-4 p-0">
          {#each CATALOG_POSTS as post (post.slug)}
            <li class="min-w-0" data-post={post.slug}>
              <IndexPost postMeta={post} />
            </li>
          {/each}
        </ul>
      </section>
    </main>
  </div>
</div>
