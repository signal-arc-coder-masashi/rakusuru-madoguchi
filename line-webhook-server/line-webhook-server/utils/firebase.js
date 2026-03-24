// ✅ services/firebase.js 完全版（カテゴリコメント＆デバッグログ対応）
// ============================================================

// ✅ firebase-admin モジュール読み込み
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

// ✅ Firestore インスタンス保持用（シングルトン対応）
let db;

/**
 * ✅ Firestore 初期化関数
 * - 複数回呼ばれても初期化は一度だけ
 * - applicationDefault を使用（サービスアカウント認証）
 */
export function initFirestore() {
  if (!db) {
    console.log('🔧 Firestore 初期化開始');
    initializeApp({
      credential: applicationDefault(),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
    db = getFirestore();
    console.log('✅ Firestore 初期化完了');
  } else {
    console.log('📦 Firestore は既に初期化済み');
  }
  return db;
}

/**
 * ✅ POSTBACK データ保存処理
 * - ユーザーID別に postbacks コレクションへ保存
 * - 文字列化チェックありで安全
 * @param {string} userId 
 * @param {string|object} postbackData 
 */
export async function savePostbackToFirestore(userId, postbackData) {
  const firestore = initFirestore();
  const ref = firestore.collection('users').doc(userId).collection('postbacks');

  // 🔍 文字列以外なら stringify（例: JSONオブジェクト形式対応）
  const safeData = typeof postbackData === 'string'
    ? postbackData
    : JSON.stringify(postbackData);

  try {
    await ref.add({
      postbackData: safeData,
      timestamp: FieldValue.serverTimestamp(),
    });
    console.log(`✅ Postback 保存成功: ${userId}`);
  } catch (error) {
    console.error(`❌ Postback 保存失敗: ${userId}`, error);
  }
}

/**
 * ✅ 会話ログ保存処理
 * - userId/logs に追加
 * - メッセージとBot応答のペアを保存
 * @param {string} userId 
 * @param {string} userMessage 
 * @param {string} botReply 
 */
export async function saveConversationLog(userId, userMessage, botReply) {
  const firestore = initFirestore();
  const ref = firestore.collection('users').doc(userId).collection('logs');

  try {
    await ref.add({
      userMessage,
      botReply,
      timestamp: FieldValue.serverTimestamp(),
    });
    console.log(`📝 会話ログ保存成功: ${userId}`);
  } catch (error) {
    console.error(`❌ 会話ログ保存失敗: ${userId}`, error);
  }
}

/**
 * ✅ Firestore インスタンス直接参照用（外部利用が必要な場合）
 */
export { db };
