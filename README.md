# rirekisho-pdf

`source/resume.yaml` から日本式の履歴書PDFを生成するローカルツールです。ReactでA4固定レイアウトのHTMLを作り、PlaywrightのChromiumでPDF化します。外部SaaSや外部APIは使いません。

## 注意

同梱の `source/resume.yaml` は、架空の人物「山田 みのり」のサンプルです。自分の履歴書を作成する場合は、実際の履歴書データや写真をローカルで管理してください。

## セットアップ（初回のみ）

```bash
npm install
```

Docker Composeで使う場合:

```bash
docker compose build
docker compose run --rm app npm install
```

## 使い方

```bash
# PDF生成（dist/resume/resume.pdf）
npm run pdf

# HTMLだけ生成して確認
npm run build
```

Docker Composeで使う場合:

```bash
# PDF生成（dist/resume/resume.pdf）
docker compose run --rm app npm run pdf

# HTMLだけ生成して確認
docker compose run --rm app npm run build
```

## 画面確認

```bash
npm run dev
```

表示されたローカルURLをブラウザで開くと、PDF化前の履歴書を確認できます。

Docker Composeで起動する場合:

```bash
docker compose run --rm -p 5173:5173 app npm run dev -- --host 0.0.0.0
```

## 入力データ

入力データは `source/resume.yaml` です。写真を使う場合は、たとえば `public/photo.jpg` を配置し、`photoPath` に `/photo.jpg` を指定します。写真を指定しない、またはファイルがない場合は、写真枠だけが表示されます。

主な項目:

| 項目 | 内容 |
|---|---|
| `createdAt` | 作成日 |
| `name`, `kana` | 氏名、ふりがな |
| `birthDate`, `age`, `gender` | 生年月日、年齢、性別 |
| `address`, `addressKana`, `phone`, `email` | 現住所、連絡情報 |
| `contactAddress`, `contactAddressKana`, `contactPhone`, `contactEmail` | 連絡先 |
| `education` | 学歴 |
| `workExperience` | 職歴 |
| `licenses` | 免許・資格 |
| `motivation` | 志望動機・特技・アピールポイント |
| `requests` | 本人希望欄 |
| `photoPath` | ローカル写真パス |

## ファイル構成

| ファイル | 用途 |
|---|---|
| `source/resume.yaml` | 履歴書データ |
| `src/types.ts` | データ型 |
| `src/loadResume.ts` | YAML読み込み |
| `src/Rirekisho.tsx` | 履歴書Reactコンポーネント |
| `src/styles.css` | A4・罫線レイアウト |
| `scripts/build.ts` | HTML/PDF生成 |

## 出力

`dist/resume/resume.html` と `dist/resume/resume.pdf` に生成されます。
