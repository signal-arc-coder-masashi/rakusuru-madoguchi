// ✅ services/firestoreService.js
import admin from 'firebase-admin';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

// ✅ 初期化（Cloud Run / Firebase Hosting 両対応）
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
}

const db = getFirestore();

/**
 * 🔄 ユーザーセッションを保存
 */
export async function saveUserSession(userId, sessionData) {
  try {
    const { step, summary, rawAnswers } = sessionData;

    // ⚠️ summaryが不完全な場合の警告ログ
    if (!summary || typeof summary !== 'object') {
      console.warn(`⚠️ [Firestore] summary が未定義 or 不正な形式: userId=${userId}`, summary);
    }

    await db
      .collection('users')
      .doc(userId)
      .collection('session')
      .doc('current')
      .set({
        ...sessionData,
        updatedAt: FieldValue.serverTimestamp(),
      });

    console.log(`✅ [Firestore] セッション保存成功: userId=${userId}`);
  } catch (error) {
    console.error(`❌ [Firestore] セッション保存失敗 (${userId}):`, error.message || error);
  }
}

/**
 * 🔎 セッション取得
 */
export async function getUserSession(userId) {
  try {
    const doc = await db
      .collection('users')
      .doc(userId)
      .collection('session')
      .doc('current')
      .get();

    if (doc.exists) {
      const data = doc.data();
      console.log(`📥 [Firestore] セッション取得: userId=${userId}`, data);
      return data;
    } else {
      console.log(`⚠️ [Firestore] セッションなし: userId=${userId}`);
      return null;
    }
  } catch (error) {
    console.error(`❌ [Firestore] セッション取得失敗 (${userId}):`, error.message || error);
    return null;
  }
}

/**
 * 🗑️ セッション削除
 */
export async function clearUserSession(userId) {
  try {
    await db
      .collection('users')
      .doc(userId)
      .collection('session')
      .doc('current')
      .delete();

    console.log(`🗑️ [Firestore] セッション削除成功: userId=${userId}`);
  } catch (error) {
    console.error(`❌ [Firestore] セッション削除失敗 (${userId}):`, error.message || error);
  }
}

/**
 * 💬 会話ログ保存
 */
export async function saveConversationLog(userId, userMessage, botReply) {
  try {
    if (!botReply || typeof botReply !== 'string') {
      console.warn(`⚠️ [Firestore] botReply が未定義 or 文字列でない:`, botReply);
    }

    await db
      .collection('users')
      .doc(userId)
      .collection('logs')
      .add({
        userMessage,
        botReply,
        timestamp: FieldValue.serverTimestamp(),
      });

    console.log(`📝 [Firestore] 会話ログ保存成功: userId=${userId}`);
  } catch (error) {
    console.error(`❌ [Firestore] 会話ログ保存失敗 (${userId}):`, error.message || error);
  }
}
