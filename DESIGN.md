# このブログのデザイン正本

この文書は、このブログの見た目（色の役割・操作できる要素の状態・タイポグラフィ・カードの構成）の基準である。実装とレビューは、ここに書いた観測可能な見た目と一致を照合する。

色と角丸の値は `src/lib/style/color-theme.css` と `src/lib/style/theme.css` で定義し、共有スタイルの実効クラスは `src/lib/style/styles.ts` が定める。寸法とタイポグラフィは Tailwind の scale（spacing・text）をトークンとして使う。この文書はトークン名で参照し、括弧に値を添える。実装でトークンの値を変えるときは、この文書の対応する記述を同じ変更に含める。既定のテーマはダークで、ライトでは構成が同じままトークン値が入れ替わる。

## 1. 色と役割

色の値の正本は `src/lib/style/color-theme.css`。この表はトークンの役割を定める。コードと ui コンポーネントが参照しないトークン（sidebar 系・chart 系・popover 系など）は持たない。必要になったときは color-theme.css とこの表へ同時に足す。

| トークン | 役割 |
| --- | --- |
| `--background` | ページ背景 |
| `--card` | カードの面（背景との色差だけで面を区切る） |
| `--foreground` | 標準の文字色 |
| `--content-foreground` | カード内の補助テキスト（概要・メタ行） |
| `--primary` | ホバー時の面（アイコンボタン）・選択中のアイコンボタンの面・メタアイコンの枠 |
| `--primary-strong` | リンクの hover 文字色・アイコンの色・ホバー時のリング |
| `--primary-foreground` | shadcn ui コンポーネント内部の対比文字色（button 等） |
| `--secondary` / `--secondary-foreground` | shadcn ui コンポーネント内部（button の variant 等） |
| `--muted` / `--muted-strong` | 入力欄の面とそのホバー |
| `--muted-foreground` | 補助的な文字色（placeholder 等） |
| `--accent` | タイトル左バー・選択中の pagination の面 |
| `--destructive` | エラー・無効入力の表示 |
| `--border` | 区切り線・入力部品の枠 |
| `--ring` | キーボードフォーカスのリング |
| `--input` | shadcn 入力部品の枠（ダークテーマの入力面） |

アクセント色（`--accent`・`--primary`・`--primary-strong`）を使うのは、タイトル左バー、メタアイコン背景、リンク文字の hover 色、クリック可能要素の hover・選択中の面だけである。タイトルの静止時の文字色、カードの縁、カードの面・縁・影のホバー反応には使わない。

## 2. 操作できる要素（clickable）

ボタン・リンク・入力欄など操作できる要素の状態は、`src/lib/style/styles.ts` の完成品定数（`clickableIcon`・`clickableCardIcon`）と、1箇所でしか使わない要素へのインライン指定（Post と索引カードのタイトルリンク・SearchInputField の入力欄）が正本である。新しく操作できる要素を足すときは、同種の既存要素の定数を使うか、ここに合う状態の見た目を引き継ぐ。

| 状態 | 見た目 |
| --- | --- |
| ホバー | アイコン型は面が `--primary`・文字とリングが `--primary-strong`。リンクは文字だけが `--primary-strong` に変化する。入力欄は面が `--muted-strong` になる |
| キーボードフォーカス | `--ring` の 3px リング。面は変化しない |
| 無効（disabled / aria-disabled） | 不透明度 50% で操作できない |
| 選択中（data-active） | アイコンボタンは面 `--primary`・文字 `--primary-strong`。pagination のページ番号は面 `--accent`・文字 `--card` |
| 無効な入力（aria-invalid） | 枠とリングが `--destructive`（shadcn ui 入力部品の既定） |

要素の静止時の面・縁・影は持たない（border-0・shadow-none・ring-0）。角丸は `--radius-md`。

## 3. タイポグラフィ

- 見出し（`headingTitle`）: 記事詳細では text-4xl（36px）・行高 1.4。一覧の索引カードでは text-xl（20px）・leading-7（28px）・font-semibold に差し替える
- ラベル（`headingLabel`）: text-xl（20px）・extrabold。検索カードのフィールドラベルに使う
- 見出しとラベルは左にアクセントバー（幅 spacing-1・色 `--accent`・角丸 `--radius-md`）を持ち、文字はバーから spacing-5 右に始まる。実装は `src/lib/style/styles.ts` が正本

## 4. カードシェル（共通）

| 属性 | 値 |
| --- | --- |
| 面 | `--card`（ライト oklch(1 0 0) / ダーク oklch(0.26 0.01 250)）。背景との色差だけで面を区切る |
| 縁 | なし |
| 影 | なし |
| 角丸 | `--radius`（0.625rem）。Header のみ上辺 0 |
| 内側余白 | 記事詳細の Post・Search は四方 spacing-6（1.5rem）。一覧の索引カードは四方 spacing-4（1rem）。Header は横 spacing-6（1.5rem・24px）・縦 spacing-4（1rem） |
| ホバー | 面・縁・影とも変化しない（静止） |
| 読み込み中 | 検索の読み込み中は面のみを点滅表示し、内部を非表示にする |

ページ背景は `--background`（ライト oklch(0.95 0.01 250) / ダーク oklch(0.22 0.01 250)）で、カード面との色差だけで面を認識させる。

## 5. ホーム記事一覧と記事詳細

### ホームの配置

外枠は max-w-5xl（1024px）・中央寄せ・横 px-5（20px）。Header と main の間隔、検索と一覧の間隔は gap-5（20px）。

| 画面幅 | 検索 | 記事一覧 | 配置 |
| --- | --- | --- | --- |
| 768px 未満 | w-full | w-full | 縦積み |
| 768px 以上 | w-60（240px）・縮小なし | 残り幅 | 横並び |

1280px の一覧幅は724px、768pxでは468pxとなる。

### 一覧の索引カード

記事ごとに横長カード1枚を置き、記事間は gap-4（16px）。シェルは4.に従う。カード全体は静止し、タイトルリンクだけに hover・focus 状態を持つ。

| 属性 | 見た目 |
| --- | --- |
| 列順 | タイトル → 作成日 → 分類（カテゴリ・タグ） |
| 一覧コンテナ幅 28rem（448px）以上 | minmax(0, 1fr)・96px・112px、列間16px |
| 一覧コンテナ幅 28rem 未満 | minmax(0, 1fr)・96px、分類は次行で全列にまたがる |
| 配置 | grid の align-items: center。複数行タイトルでも日付との上下中央が揃う。日付の左端はタイトル長に依存しない |
| タイトル | text-xl（20px）・leading-7（28px）・font-semibold。全文を自然に折り返す。headingTitle の左バーを持つ。静止時 --foreground、hover 時 --primary-strong、focus 時3pxの --ring リング |
| 日付 | 作成日のみ、YYYY-MM-DD、幅96px・折返しなし・tabular-nums |
| 分類 | カテゴリの後にタグ。タグは個別要素として折り返し、タグ間は / 区切り |
| メタ | text-sm（14px）・leading-6（24px）・--content-foreground |
| 内容 | タイトル・作成日・カテゴリ・タグで構成する。タイトルもタグも横にはみ出さない |

### 記事詳細の Post カード

上から タイトル帯 → 本文領域 の順に置く。本文領域に記事本文と、記事に画像がある場合の画像を含む。Post のタイトルリンク付き表示は概要の表示指定にも対応するが、ホーム一覧は上記の索引カードを使う。

#### タイトル帯

- タイトルとメタ行を含む。記事詳細、および `description` または `excerpt` の値を概要として表示する Post では、下辺を 1px の罫線（`--border`）で区切る。罫線までの余白は spacing-4（1rem）
- タイトルリンク付き Post に概要の値がない、または概要を表示しない場合は罫線と罫線までの余白を設けない
- 本文領域はタイトル帯から spacing-4（1rem）離れて始まる

#### タイトル

- 記事詳細: text-4xl（36px）・行高 1.4。文字色は prose の見出し色（ダークでは白）
- Post のタイトルリンク付き表示は text-2xl（24px）・extrabold・行高 1.4。hover 時に文字色が `--primary-strong` へ変化する

#### メタ行

- タイトルの spacing-3（0.75rem）下に置く
- アイコン+テキストの組（組内の間隔 spacing-2）を横に並べる。行の間隔は spacing-4（1rem）で、幅が足りなければ折り返す
- 項目の順序: 作成日 → カテゴリ → タグ（`/` 区切りで 1 項目にまとめる）。更新日は表示指定があり作成日より後の日付があるときだけ作成日の後に置く
- アイコン枠: size-8（2rem）四方、角丸 `--radius-sm`、背景 `--primary`、内側 spacing-2（0.5rem）。アイコンの色は `--primary-strong`
- テキスト: text-sm（14px）。文字色は prose の本文色

#### 本文領域

- 要素間 spacing-3（0.75rem）で縦に積む。表示条件に応じて次を含む
  - 概要（Post の表示指定があるとき）: text-sm（14px）・`--content-foreground`
  - 画像（表示する指定があり、記事に画像があるとき）: 幅 100%・角丸 0.625rem・shadow-sm の影
  - 記事本文（記事ページ）: prose 既定の見た目

#### アクセントの置き場所

アクセントの置き場所は「1. 色と役割」の記述に従う。

## 6. Header カード

上辺を画面上端に合わせて置き、上辺の角丸は 0 にする。内部の横余白 spacing-6（1.5rem・24px）・縦余白 spacing-4（1rem）。外枠の横 px-5（20px）は5.のホーム配置に従う。内側の内容（サイト名・テーマ切替・リポジトリへのリンク）は各部品の現行どおり。

## 7. Search カード

シェルは 4. に従う。内側の内容（検索入力・フィルタ・結果）は各部品の現行どおり。
