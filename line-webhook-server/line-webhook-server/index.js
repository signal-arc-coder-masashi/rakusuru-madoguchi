// ✅ index.js：LINE Webhook + 汎用API + Cloud Run対応構成
// ============================================================

import express from 'express';
import dotenv from 'dotenv';
import { middleware as lineMiddleware } from '@line/bot-sdk';
import webhookRouter from './routes/webhook.js';

// ✅ 環境変数読み込み (.env / env.yaml どちらも対応)
dotenv.config();

// ✅ アプリ初期化
const app = express();
const PORT = process.env.PORT || 8080;

// ✅ デバッグログ
console.log('🌍 環境変数 PORT:', process.env.PORT);
console.log('🔐 LINE_CHANNEL_ACCESS_TOKEN:', process.env.LINE_CHANNEL_ACCESS_TOKEN ? '✅' : '❌ Missing');
console.log('🔐 LINE_CHANNEL_SECRET:', process.env.LINE_CHANNEL_SECRET ? '✅' : '❌ Missing');

// ✅ LINE SDK設定（署名検証ミドルウェア用）
const lineConfig = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};

// ============================================================
// 🔐 LINE Webhookルート（署名検証：JSONパース前に必要）
// ============================================================
// Cloud Runでは `/webhook` に対してLINEからのPOSTが来る
app.use('/webhook', lineMiddleware(lineConfig)); // 🔒 LINE署名検証ミドルウェア
app.use('/webhook', webhookRouter);              // 🎯 イベント処理（別ファイルに分離）

// ============================================================
// 🔧 通常API用ルート（/test など）JSONパースOK
// ============================================================
app.use(express.json()); // 🛠 一般的なAPI用ミドルウェア（Webhookより後）

// ✅ テスト用POSTエンドポイント（curlで確認可）
app.post('/test', (req, res) => {
  try {
    console.log('✅ /test POST受信:', JSON.stringify(req.body, null, 2));
    res.status(200).json({ status: 'ok', message: 'テスト受信成功', data: req.body });
  } catch (err) {
    console.error('❌ /test 処理エラー:', err);
    res.status(500).send('テストAPI処理失敗');
  }
});

// ✅ Cloud Run用ヘルスチェックルート（GET /）
app.get('/', (_req, res) => {
  console.log('📡 ヘルスチェック受信');
  res.status(200).send('OK');
});

// ============================================================
// 🚀 サーバー起動（Cloud Runでは PORT=8080 自動設定）
// ============================================================
app.listen(PORT, () => {
  console.log(`🚀 Server 起動成功：ポート ${PORT} 番で待機中`);
});
