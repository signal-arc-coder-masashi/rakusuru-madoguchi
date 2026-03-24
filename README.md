# 楽する窓口（Rakusuru Madoguchi）

LINEを窓口にした業務自動化サーバー。お客様からのLINEメッセージを受け取り、AIで内容を解析・整理してGoogleドキュメントやスプレッドシートへ自動記録する。

## アーキテクチャ

```
line-webhook-server/
├── index.js          # Expressサーバー・LINEウェブフックエントリ
├── routes/           # ルーティング
├── services/         # AI処理・Firebase・GAS連携
├── utils/            # ユーティリティ
├── Dockerfile        # Cloud Runデプロイ用
└── cloudbuild.yaml   # Cloud Build設定
```

## 技術スタック

- **ランタイム**: Node.js (ESM)
- **Webhook**: LINE Messaging API (`@line/bot-sdk`)
- **AI**: OpenAI API（メッセージ解析・整理）
- **DB**: Firebase Firestore
- **連携**: Google Apps Script（ドキュメント・スプレッドシート自動生成）
- **インフラ**: Google Cloud Run + Cloud Build

## 主な機能

- LINEからのメッセージを受信してAIで解析
- Firestoreへの自動保存
- GAS経由でGoogleドキュメント・スプレッドシートを自動生成
- Cloud Runでのサーバーレス運用

## セットアップ

### 環境変数

`env.yaml` を作成（`env.example.yaml` を参照）:

```yaml
LINE_CHANNEL_SECRET: 'your-secret'
LINE_CHANNEL_ACCESS_TOKEN: 'your-token'
OPENAI_API_KEY: 'your-key'
GAS_URL: 'https://...'
FIREBASE_JSON: |
  { ... }
```

### ローカル起動

```bash
npm install
npm start
```

### Cloud Runデプロイ

```bash
gcloud builds submit --config cloudbuild.yaml
```

## 変更履歴

### 2026-03-25
- **内容**: GitHubリポジトリ初期登録
- **理由**: ポートフォリオ・案件対応用に公開管理へ移行
