// ✅ services/handlers/postbackHandler.js（修正版）
// ============================================================

import { savePostbackToFirestore } from '../../utils/firebase.js';

/**
 * ポストバックイベントを処理
 * @param {Object} event - LINEポストバックイベント
 * @param {Object} client - LINE SDKクライアント
 */
export async function handlePostback(event, client) {
  try {
    const { replyToken, source, postback } = event;
    const userId = source.userId;

    // postback.data を安全に文字列化（Object対応）
    const dataStr = typeof postback.data === 'string'
      ? postback.data
      : JSON.stringify(postback.data);

    // ✅ Firestoreに保存
    await savePostbackToFirestore(userId, dataStr);
    console.log(`✅ Firestoreに保存: userId=${userId}, data=${dataStr}`);

    // ✅ ユーザーに返信
    await client.replyMessage(replyToken, {
      type: 'text',
      text: `ポストバックを受け取りました！内容: ${dataStr}`,
    });
  } catch (error) {
    console.error('❌ ポストバック処理エラー:', error);
  }
}
