// ✅ steps/confirmation.js

import { sendFlexMessage, sendTextMessage, buildProposalFlex } from '../utils/lineMessage.js';
import { generateSummary } from '../services/gptService.js';
import { sendToGAS } from '../services/gasService.js';
import { updateUserSession } from '../services/firestoreService.js';

/**
 * ✅ 「確認ステップ」で「はい」または「いいえ」に応答したときの処理
 */
export async function handleConfirmationStep(userId, userMessage, session) {
  console.log('🟡 handleConfirmationStep 開始: ', { userId, userMessage });

  const step = session.step;
  const raw = session.rawAnswers;

  // ⚠️ ステップ確認
  if (step !== 'confirm') {
    console.warn('⚠️ ステップ不一致: 現在のステップ =', step);
    return {
      type: 'text',
      text: '⚠️ ステップエラー：確認ステップではありません。',
    };
  }

  // ✅ 型チェック
  if (!raw || typeof raw !== 'object') {
    console.error('❌ rawAnswers が不正です:', raw);
    return {
      type: 'text',
      text: '⚠️ 入力情報が壊れています。最初からやり直してください。',
    };
  }

  // ❌ 「いいえ」：セッション初期化
  if (userMessage === 'いいえ') {
    await updateUserSession(userId, { step: 'clientName', rawAnswers: {} });
    return {
      type: 'text',
      text: '❌ キャンセルしました！\n最初からやり直しますね。\n\nまずはお名前を教えてください。',
    };
  }

  // ✅ 「はい」：要約生成 → セッション保存 → GAS送信
  if (userMessage === 'はい') {
    try {
      // ✨ 要約生成
      const summaryResult = await generateSummary(raw);
      if (!summaryResult || typeof summaryResult !== 'object') {
        throw new Error('summary生成に失敗しました');
      }

      const { summary, aiApproach, proposalList } = summaryResult;
      console.log('📄 summary 生成 OK');

      // 🔄 セッション更新（step → done）
      const updatedSession = {
        ...session,
        step: 'done',
        summary,
        rawAnswers: {
          ...raw,
          aiApproach,
          proposalList,
        },
      };
      await updateUserSession(userId, updatedSession);

      // 📤 GASへPOST送信
      const gasResponse = await sendToGAS({
        userId,
        summary,
        aiApproach,
        proposalList,
        rawAnswers: updatedSession.rawAnswers,
      });

      console.log('📡 GASからの応答:', gasResponse);

      // ✅ どちらの戻り形式でも拾えるように吸収
      const resp = gasResponse?.responseData ?? gasResponse ?? {};
      const docUrl = typeof resp.docUrl === 'string' ? resp.docUrl : undefined;
      const folderUrl = typeof resp.folderUrl === 'string' ? resp.folderUrl : undefined;

      if (docUrl) {
        try {
          // Flex組み立て＆送信
          const proposalFlex = buildProposalFlex(docUrl, folderUrl);
          await sendFlexMessage(userId, proposalFlex);

          return {
            type: 'text',
            text: '✅ ご提案書をLINEにお届けしました！\nボタンから開いてご確認ください😊',
          };
        } catch (flexErr) {
          console.warn('⚠️ Flex送信失敗。テキストでフォールバック:', flexErr?.message || flexErr);
          // フォールバック：テキストでURLを送る
          await sendTextMessage(
            userId,
            `✅ ご提案書を作成しました。\nこちらからご確認ください：\n${docUrl}`
          );
          return { type: 'none' };
        }
      } else {
        console.warn('⚠️ GAS応答に docUrl が含まれていません:', gasResponse);
        return {
          type: 'text',
          text: '⚠️ 提案書の生成に失敗しました。少し時間をおいて再度お試しください。',
        };
      }
    } catch (error) {
      console.error('❌ 処理中にエラー発生:', error);
      return {
        type: 'text',
        text: '⚠️ 内部エラーが発生しました。\n時間をおいて再度お試しください。',
      };
    }
  }

  // ❓「はい」「いいえ」以外の入力
  console.log('❓ 想定外の入力:', userMessage);
  return {
    type: 'text',
    text: '「はい」または「いいえ」で答えてください 🙏',
  };
}
