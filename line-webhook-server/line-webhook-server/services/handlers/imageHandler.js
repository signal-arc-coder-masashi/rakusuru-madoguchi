// ✅ services/handlers/imageHandler.js（共通replyText対応）
// ============================================================

import { replyText } from '../../utils/line.js'; // ✅ 共通返信関数を使用

/**
 * 画像メッセージイベントを処理
 * @param {Object} event - LINEの画像メッセージイベント
 * @param {Object} client - LINE SDK クライアント
 */
export async function handleImage(event, client) {
  try {
    const replyToken = event.replyToken;

    console.log('🖼️ 画像メッセージ受信: 画像ID →', event.message?.id);

    // ⚠️ 画像処理は未実装
    await replyText(client, replyToken, '画像を受け取りました！📷（まだ処理には対応してないぞ〜）');

  } catch (err) {
    console.error('❌ 画像メッセージ処理エラー:', err);

    try {
      await replyText(client, event.replyToken, '画像処理中にエラーが発生しちまった！また試してくれ！👼');
    } catch (fallbackErr) {
      console.error('❌ エラーレスポンスも送れませんでした:', fallbackErr);
    }
  }
}
