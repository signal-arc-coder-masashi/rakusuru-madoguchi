import { getUserSession, saveUserSession, saveConversationLog } from '../firestoreService.js';
import { getNextStep, getPromptByStep } from '../steps/stepManager.js';
import { generateCharacterReply } from '../gptService.js';
import { replyText } from '../../utils/line.js';
import { replyFlex, greetingWithChoicesFlex } from '../../utils/lineFlex.js';
import { sendToGAS } from '../gasService.js';

/**
 * 📩 テキストメッセージイベントを処理（ステップ制御／GPT応答）
 */
export async function handleText(event, client, displayName = 'お客様') {
  const userMessage = event?.message?.text?.trim().toLowerCase();
  const replyToken = event?.replyToken;
  const userId = event?.source?.userId;

  try {
    if (!userMessage || typeof userMessage !== 'string') throw new Error('🔚 メッセージが無効');
    if (!replyToken) throw new Error('🔚 replyTokenが存在しない');

    console.log('📨 ユーザーメッセージ:', userMessage);

    const sessionData = await getUserSession(userId);
    const currentStep = sessionData?.step || null;

    const startWords = ['スタート', 'start', '仕切り直し', 'リセット', 'はじめ', '初め'];
    const greetingWords = ['問合せ', '相談'];

    // 🟢 スタートトリガー
    if (startWords.includes(userMessage)) {
      await saveUserSession(userId, { step: null });
      const flex = greetingWithChoicesFlex(displayName, 'ラクする窓口');
      console.log('📤 Flex送信: greetingWithChoicesFlex');
      await replyFlex(client, replyToken, 'ようこそ！選択してください。', flex);
      return;
    }

    // 🟢 greeting後の分岐
    if (greetingWords.includes(userMessage)) {
      if (userMessage === '問合せ') {
        await saveUserSession(userId, { step: 'clientName' });
        const prompt = getPromptByStep('clientName');
        console.log('▶️ ステップ開始: clientName');
        await replyText(client, replyToken, prompt);
      } else {
        const botReply = await generateCharacterReply('相談したいことがあるようです');
        await replyText(client, replyToken, botReply);
      }
      return;
    }

    // ✅ confirmステップ分岐
    if (currentStep === 'confirm') {
      if (userMessage === 'はい') {
        await saveUserSession(userId, { ...sessionData, step: 'done' });

        const flexContent = {
          type: 'bubble',
          body: {
            type: 'box',
            layout: 'vertical',
            spacing: 'md',
            contents: [
              {
                type: 'text',
                text: '📌 お問合せありがとうございます！',
                weight: 'bold',
                size: 'md',
                color: '#333333',
                wrap: true
              },
              {
                type: 'text',
                text: 'いただいた内容を整理して、後ほどご提案をお送りしますね。',
                size: 'sm',
                color: '#666666',
                wrap: true
              }
            ]
          }
        };

        console.log('✅ ヒアリング完了');
        await replyFlex(client, replyToken, 'お問い合わせ完了', flexContent);

        // 🔁 GAS送信（ヒアリング結果）
        try {
          const { summary, aiApproach, proposalList } = await createProposalAndSummary(sessionData);

          await sendToGAS({
            userId,
            summary,
            rawAnswers: {
              ...sessionData,
              aiApproach,
              proposalList
            }
          });
        } catch (err) {
          console.error('❌ GAS送信失敗:', err);
        }

        return;
      } else if (userMessage === 'いいえ') {
        await replyText(client, replyToken, 'ご希望の箇所を教えていただければ、修正いたします！');
        return;
      }
    }

    // 🔄 ステップヒアリング
    if (currentStep && currentStep !== 'done') {
      const updatedSession = { ...sessionData, [currentStep]: userMessage };
      const nextStep = getNextStep(currentStep);

      if (nextStep === 'confirm') {
        updatedSession.step = 'confirm';
        await saveUserSession(userId, updatedSession);

        const { summary, aiApproach, proposalList } = await createProposalAndSummary(updatedSession);

        const confirmPrompt = getPromptByStep('confirm');
        const fullText = `🌟 解決へのアプローチ\n${aiApproach}\n\n💡 ご提案内容\n${proposalList}\n・…など、目的に応じて柔軟なご提案が可能です。\n\n🧾 ヒアリングサマリー\n${summary}`;
        await replyText(client, replyToken, `${fullText}\n\n${confirmPrompt}`);
      } else if (nextStep) {
        updatedSession.step = nextStep;
        await saveUserSession(userId, updatedSession);
        const prompt = getPromptByStep(nextStep);
        await replyText(client, replyToken, prompt);
      } else {
        await saveUserSession(userId, { step: 'done' });
        const completeMsg = getPromptByStep('done');
        await replyText(client, replyToken, completeMsg);
      }

      if (userId) {
        await saveConversationLog(userId, `[${currentStep}] ${userMessage}`, `(次ステップ: ${nextStep || '完了'})`);
      }

      return;
    }

    // 🤖 GPT応答（通常）
    const botReply = await generateCharacterReply(userMessage);
    await replyText(client, replyToken, botReply);
    if (userId) await saveConversationLog(userId, userMessage, botReply);

  } catch (error) {
    console.error('❌ テキスト処理エラー:', error.message || error);
    try {
      await replyText(client, replyToken, '⚠️ メッセージの処理中に問題が発生しました。もう一度お願いします！');
    } catch (nestedError) {
      console.error('❌ フォールバック応答失敗:', nestedError.message || nestedError);
    }
  }
}

/**
 * ✨ フル出力＋Docs送信用に要素分解
 */
async function createProposalAndSummary(session) {
  const clientName = session.clientName || '（未入力）';
  const businessType = session.businessType || '（未入力）';
  const challenge = session.challenge || '（未入力）';
  const goal = session.goal || '（未入力）';

  const summary = `お名前：${clientName}\n事業内容：${businessType}\nお困りごと：${challenge}\n理想の未来：${goal}`;

  const approachPrompt = `以下の事業ヒアリング内容を元に、AIを活用した課題解決アプローチを150字以内で提案してください。\n\n${summary}`;
  const aiApproach = await generateCharacterReply(approachPrompt);

  const proposalPrompt = `上記のヒアリング内容をもとに、実際に弊社が支援可能な施策を3つ、箇条書きで提案してください。各項目は15〜30字以内で簡潔に記述してください。\n\n${summary}`;
  const proposalRaw = await generateCharacterReply(proposalPrompt);

  const proposalList = proposalRaw
    .split('\n')
    .filter(Boolean)
    .map(line => (line.startsWith('・') ? line : `・${line}`))
    .join('\n');

  return { summary, aiApproach, proposalList };
}
