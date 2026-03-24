// ✅ utils/line.js：LINE共通返信ユーティリティ
// ============================================================

/**
 * LINEにテキストを「reply」で送信する関数（Webhook内用）
 * @param {Object} client - LINE SDK クライアント
 * @param {string} replyToken - 応答トークン
 * @param {string} text - 応答するテキスト本文
 */
export async function replyText(client, replyToken, text) {
  try {
    if (!text || typeof text !== 'string' || text.trim() === '') {
      console.error('⚠️ 無効な text を検出（送信スキップ）:', text);
      return;
    }

    await client.replyMessage(replyToken, {
      type: 'text',
      text,
    });

    console.log('✅ LINEメッセージ送信成功:', text);
  } catch (err) {
    console.error('❌ LINEメッセージ送信失敗:', err);
  }
}

/**
 * 任意のユーザーにテキストを「push」で送信する関数（Webhook外など）
 * @param {string} userId - ユーザーのLINE ID
 * @param {string} text - 送信するテキスト本文
 */
// ✅ default export に合わせる
import lineClient from './lineClient.js';


export async function sendTextMessage(userId, text) {
  try {
    if (!text || typeof text !== 'string' || text.trim() === '') {
      console.warn('⚠️ 無効な送信テキストです:', text);
      return;
    }

    await lineClient.pushMessage(userId, {
      type: 'text',
      text,
    });

    console.log(`✅ sendTextMessage 成功: ユーザー: ${userId}, テキスト: ${text}`);
  } catch (err) {
    console.error('❌ sendTextMessage エラー:', err.message);
  }
}

/**
 * 任意のユーザーにFlex Messageを「push」で送信する関数
 * @param {string} userId - ユーザーのLINE ID
 * @param {Object} flexContent - Flex Messageのオブジェクト
 */
export async function sendFlexMessage(userId, flexContent) {
  try {
    if (!flexContent || typeof flexContent !== 'object') {
      console.warn('⚠️ Flex内容が不正です:', flexContent);
      return;
    }

    await client.pushMessage(userId, {
      type: 'flex',
      altText: '📄 ご提案資料が届いています',
      contents: flexContent,
    });

    console.log(`✅ sendFlexMessage 成功: ユーザー: ${userId}`);
  } catch (err) {
    console.error('❌ sendFlexMessage エラー:', err.message);
  }
}
