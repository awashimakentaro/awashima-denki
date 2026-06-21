# microCMS 設計メモ

## 環境変数

```text
MICROCMS_SERVICE_DOMAIN=サービスドメイン
MICROCMS_API_KEY=読み取り用APIキー
MICROCMS_WRITE_API_KEY=問い合わせ登録用APIキー
```

`MICROCMS_WRITE_API_KEY` を未設定にした場合は `MICROCMS_API_KEY` を使います。本番では読み取り用と書き込み用を分けてください。

## API

### profile

オブジェクト形式。所有資格、得意分野、所属・登録情報、顔写真、プロフィール文はここから編集します。

```text
name: テキスト
title: テキスト
message: 複数行テキスト
association: 複数行テキスト
licenses: 複数行テキスト
specialties: 複数行テキスト
image: 画像
```

`association`、`licenses`、`specialties` は1行ごとに1項目として表示します。

```text
association:
公益社団法人 東京電気管理技術者協会 東京第7080号
中部第121001894号

licenses:
第2種電気主任技術者
第1種電気工事士
エネルギー管理士

specialties:
電気関係全般
各種装置類の制御・シーケンス
```

サイト上の表示箇所:

```text
顔写真: プロフィール左側
name: 氏名
title: 屋号
message: 紹介文
association: 所属・登録情報
licenses: 所有資格
specialties: 得意分野
```

### works

リスト形式。

```text
title: テキスト
description: 複数行テキスト
date: 日付
image: 画像
```

### availability

リスト形式。

```text
date: 日付
status: テキストフィールド（旧項目・既存データ用）
statusSelect: セレクトフィールド
note: 複数行テキスト
```

新規入力では `statusSelect` の「状態（選択）」を使います。

```text
対応可
対応不可
予定あり
```

サイト上では `対応可` は緑、`対応不可` は赤、`予定あり` は黄で表示します。
旧データに `午後相談可`、`要相談`、`作業予定あり` が残っている場合も、サイト上では `予定あり` として表示します。

### contacts

リスト形式。フォーム送信先。

```text
name: テキスト
company: テキスト
tel: テキスト
email: テキスト
area: テキスト
replyTime: テキスト
message: 複数行テキスト
```

メール通知は `contacts` 作成時のWebhook、またはmicroCMS側の通知連携で `awashima_rt@yahoo.co.jp` に届くように設定します。
