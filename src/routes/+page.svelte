<script lang="ts">
  import SearchResult from "$/lib/components/search/SearchResult.svelte";
  import {
    pagefindHydrated,
    setupReactiveSearchResult,
  } from "$/lib/hooks/use-search-result.svelte";
  import { building } from "$app/environment";
  import { page } from "$app/state";
  import BaseLayout from "$lib/components/BaseLayout.svelte";
  import Search from "$lib/components/search/Search.svelte";

  setupReactiveSearchResult();
</script>

<BaseLayout title="Home" description="CatBraaain's personal blog site">
  <div
    class={[
      "flex flex-col md:flex-row gap-5",
      !building && page.url.searchParams.get("q") && !$pagefindHydrated && "skeleton",
    ]}
    data-pagefind-ignore="all"
  >
    <section class="min-w-0 w-full md:w-60 md:shrink-0" aria-label="検索">
      <Search />
    </section>
    <section class="@container min-w-0 w-full md:w-auto md:flex-1" aria-label="記事一覧">
      <SearchResult />
    </section>
  </div>
</BaseLayout>
