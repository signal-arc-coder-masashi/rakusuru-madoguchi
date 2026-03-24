// ✅ services/handlers/fallbackHandler.js（共通返信ユーティリティ対応）
// ============================================================

import { replyText } from '../../utils/line.js'; // ✅ 共通返信関数を使用

/**
 * 未対応メッセージタイプやイベントへのフォールバック応答
 * @param {Object} event - LINEの未対応イベントオブジェクト
 * @param {Object} client - LINE SDKクライアント（replyMessage用）
 */
export async function handleFallback(event, client) {
  try {
    const replyToken = event?.replyToken;
    const messageType = event?.message?.type || event?.type || '不明なタイプ';

    console.warn(`⚠️ フォールバック処理実行：受信タイプ → ${messageType}`);

    const fallbackText = `ごめんなさい🙏\nこの形式（${messageType}）のメッセージには、まだ対応していません。\nテキストで教えていただけると助かります！`;

    if (replyToken) {
      await replyText(client, replyToken, fallbackText);
    } else {
      console.warn('⚠️ replyToken が存在しないため応答をスキップしました');
    }
  } catch (error) {
    console.error('❌ フォールバック応答処理中のエラー:', error);
  }
}
