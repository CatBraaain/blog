<script lang="ts">
  import { searchResult } from "$/lib/hooks/use-search-result.svelte";
  import IndexPost from "$lib/components/post/IndexPost.svelte";
  import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
  } from "$lib/components/ui/empty/index.js";
  import { Pagination } from "$lib/components/ui/pagination";
  import { useCurrentPage } from "$lib/hooks/use-pagination";
  import { cn } from "$lib/utils";
  import IonSearchSharp from "~icons/ion/search-sharp";

  const currentPage = $derived(useCurrentPage());
  const postPerPage = 10;
  const totalPage = $derived(Math.ceil($searchResult.length / postPerPage));
  const pagedResult = $derived(
    $searchResult.slice((currentPage - 1) * postPerPage, currentPage * postPerPage),
  );
</script>

<div class={cn("flex flex-col gap-5")}>
  {#if $searchResult.length > 0}
    <Pagination {totalPage} {currentPage}></Pagination>
    <ul class="m-0 flex list-none flex-col gap-4 p-0">
      {#each pagedResult as postMeta (postMeta.slug)}
        <li class="min-w-0" data-post={postMeta.slug}>
          <IndexPost {postMeta} />
        </li>
      {/each}
    </ul>
    <Pagination {totalPage} {currentPage}></Pagination>
  {:else}
    <Empty class="border border-muted border-dashed bg-muted/30">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IonSearchSharp />
        </EmptyMedia>
        <EmptyTitle>No articles found</EmptyTitle>
        <EmptyDescription>Oops! No articles found. Try another search.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  {/if}
</div>
