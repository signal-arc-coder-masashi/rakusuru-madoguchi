// ✅ routes/webhook.js：LINEイベント受信 → messageHandlerへルーティング（postback対応済）
// ======================================================================

import express from 'express';
import line from '@line/bot-sdk';
import { messageEventHandler, postbackEventHandler } from '../services/messageHandler.js';
import lineClient from '../utils/lineClient.js';

const router = express.Router();

// ✅ LINE SDK 設定（環境変数から取得）
const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};

// 🚫 middleware は index.js 側で `/webhook` に直接適用されているため、
// ここ（router）では **絶対に再適用しない**。express.json() も使わない。
//
// ⚠️ もしここで `express.json()` 使うと署名検証が通らなくなり 500 になる。

// ✅ Webhook POSTエンドポイント（main処理）
router.post('/', async (req, res) => {
  try {
    const events = req.body.events;

    // ✅ イベント構造チェック
    if (!Array.isArray(events)) {
      console.error('❌ イベント形式が不正:', JSON.stringify(req.body, null, 2));
      return res.status(400).send('Invalid event format');
    }

    console.log(`📬 イベント数: ${events.length}`);

    // 🔁 各イベントの個別処理
    const results = await Promise.all(
      events.map(async (event, index) => {
        try {
          console.log(`📦 イベント #${index + 1}: type=${event.type}`);

          switch (event.type) {
            case 'message':
              console.log('📩 メッセージイベント:', JSON.stringify(event, null, 2));
              await messageEventHandler(event, lineClient);
              break;

            case 'postback':
              console.log('📮 ポストバックイベント:', JSON.stringify(event, null, 2));
              await postbackEventHandler(event, lineClient);
              break;

            default:
              console.warn(`⚠️ 未対応イベントタイプ: ${event.type}`);
          }

          return { type: event.type, status: 'handled' };
        } catch (err) {
          console.error(`❌ イベント #${index + 1} の処理中にエラー:`, err);
          return { type: event.type, status: 'error', error: err.message };
        }
      })
    );

    // ✅ 成功応答（Cloud Run & LINEサーバー向け）
    res.status(200).json({ success: true, results });
  } catch (error) {
    console.error('❌ Webhook全体処理エラー:', error);

    // ⛑ エラー時の応答（500）
    res.status(500).send('Internal Server Error');
  }
});

export default router;
