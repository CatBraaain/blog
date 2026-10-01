<script module lang="ts">
  import BulkCatalog from "$lib/components/catalog/BulkCatalog.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";

  const { Story } = defineMeta({
    title: "カタログ/索引カード統合案",
    parameters: { layout: "fullscreen" },
  });
</script>

<Story name="L-index-card · 統合プレビュー" exportName="Preview">
  <BulkCatalog />
</Story>
