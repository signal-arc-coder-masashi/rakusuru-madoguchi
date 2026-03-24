// ✅ services/messageHandler.js（debug対応・fallback強化済み）
// ============================================================

import { handleText } from './handlers/textHandler.js';
import { handleImage } from './handlers/imageHandler.js';
import { handleFallback } from './handlers/fallbackHandler.js';
import { handlePostback } from './handlers/postbackHandler.js';

/**
 * ✅ メッセージイベント処理（type: message）
 * @param {Object} event - LINEメッセージイベント本体
 * @param {Object} client - LINE SDK クライアント（replyに使用）
 */
export async function messageEventHandler(event, client) {
  try {
    // 🪵 イベント全体ログ出力（デバッグ用）
    console.log('📦 受信メッセージイベント:', JSON.stringify(event, null, 2));

    // 🛑 構造チェック
    if (!event || event.type !== 'message' || typeof event.message !== 'object') {
      console.warn('⚠️ 不正なメッセージイベント構造:', event);
      return await handleFallback(event, client);
    }

    const { message, source } = event;

    // 🔁 メッセージタイプ別に処理振り分け
    switch (message.type) {
      case 'text': {
        if (typeof message.text !== 'string') {
          console.warn('⚠️ message.text が不正:', message);
          return await handleFallback(event, client);
        }

        // ✅ LINEのプロフィール取得（displayName取得用）
        let displayName = 'お客様';
        try {
          if (source.type === 'user' && source.userId) {
            const profile = await client.getProfile(source.userId);
            displayName = profile.displayName || 'お客様';
          }
        } catch (e) {
          console.warn('⚠️ プロフィール取得失敗:', e);
        }

        return await handleText(event, client, displayName);
      }

      case 'image':
        return await handleImage(event, client);

      // 🧊 未対応メッセージタイプ
      default:
        console.warn(`⚠️ 未対応の message.type: ${message.type}`);
        return await handleFallback(event, client);
    }
  } catch (error) {
    console.error('❌ messageEventHandler エラー:', error);
    return; // 🔇 Cloud Run用に握りつぶし
  }
}

/**
 * ✅ ポストバックイベント処理（type: postback）
 * @param {Object} event - LINEポストバックイベント
 * @param {Object} client - LINE SDK クライアント
 */
export async function postbackEventHandler(event, client) {
  try {
    console.log('📨 受信ポストバックイベント:', JSON.stringify(event, null, 2));
    return await handlePostback(event, client);
  } catch (error) {
    console.error('❌ postbackEventHandler エラー:', error);
    return;
  }
}
