<script lang="ts">
  import CatalogPage from "./CatalogPage.svelte";
</script>

<div class="bg-background text-foreground">
  <div class="mx-auto max-w-5xl px-5 py-6">
    <h1 class="m-0 text-2xl font-extrabold">L-index-card · 統合プレビュー</h1>
    <p class="mb-0 mt-3 text-sm text-content-foreground">
      タイトル・日付・カテゴリ/タグの順に並べ、日付を固定列にした統合案。タイトルはSearch・Categories・Tagsと同じ20px、日付と分類は14pxで行の上下中央に揃える。カード内側余白は16px。各タイトル左には同じ見出しアクセントを付ける。
      PCでは左の検索カードを240pxに固定し、残りの幅を記事一覧に使う。狭い画面は縦積みを維持する。
      Storybookでは実記事6件の固定データを使い、更新日と抜粋は表示しない。本番ホームは検索結果を表示する。
    </p>
  </div>

  <CatalogPage />
</div>
