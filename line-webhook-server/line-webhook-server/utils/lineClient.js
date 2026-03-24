// ✅ 修正済み: utils/lineClient.js
// ==============================================

import { Client } from '@line/bot-sdk';
import dotenv from 'dotenv';

dotenv.config();

// ✅ LINE Client設定オブジェクト
const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};

// ✅ LINE Clientインスタンス生成
const lineClient = new Client(config);
console.log('✅ LINEクライアント初期化完了:', {
  channelAccessToken: config.channelAccessToken ? '✅ 取得済み' : '❌ 未設定',
  channelSecret: config.channelSecret ? '✅ 取得済み' : '❌ 未設定',
});

// ✅ default export で出力
export default lineClient;