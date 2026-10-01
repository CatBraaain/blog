<script lang="ts">
  import type { PostMeta } from "$lib/post-meta";
  import { headingTitle } from "$lib/style/styles";
  import { cn } from "$lib/utils";

  import LocalTime from "./LocalTime.svelte";

  let { postMeta }: { postMeta: PostMeta } = $props();
</script>

<article
  data-slot="post-card"
  class="not-prose min-w-0 rounded-lg border-0 bg-card p-4 shadow-none"
>
  <div class="index-row grid min-w-0 items-center gap-x-4 gap-y-1">
    <h2 class={cn(headingTitle, "min-w-0 text-xl leading-7 font-semibold")}>
      <a
        href={`/posts/${postMeta.slug}`}
        data-slot="row-title"
        class="block [overflow-wrap:anywhere] text-foreground no-underline outline-none hover:text-primary-strong focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >{postMeta.title}</a
      >
    </h2>
    <div class="whitespace-nowrap text-sm leading-6 text-content-foreground tabular-nums">
      <LocalTime dt={postMeta.createdAt} />
    </div>
    <div
      class="index-classification flex min-w-0 flex-wrap gap-x-1 text-sm leading-6 text-content-foreground"
    >
      <span data-slot="row-category">{postMeta.category}</span>
      {#if postMeta.tags.length}
        <span data-slot="row-tags" class="flex max-w-full flex-wrap gap-x-1">
          {#each postMeta.tags as tag, index (tag)}
            {#if index > 0}<span aria-hidden="true">/</span>{/if}
            <span class="max-w-full [overflow-wrap:anywhere]">{tag}</span>
          {/each}
        </span>
      {/if}
    </div>
  </div>
</article>

<style>
  .index-row {
    grid-template-columns: minmax(0, 1fr) calc(var(--spacing) * 24);
  }

  .index-classification {
    grid-column: 1 / -1;
  }

  @container (min-width: 28rem) {
    .index-row {
      grid-template-columns: minmax(0, 1fr) calc(var(--spacing) * 24) calc(var(--spacing) * 28);
    }

    .index-classification {
      grid-column: auto;
    }
  }
</style>
