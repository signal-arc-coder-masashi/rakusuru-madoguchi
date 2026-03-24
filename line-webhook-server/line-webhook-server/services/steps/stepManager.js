// services/steps/stepManager.js

const stepFlow = ['clientName', 'businessType', 'challenge',  'goal', 'confirm', 'done'];

export function getNextStep(currentStep) {
  const currentIndex = stepFlow.indexOf(currentStep);
  if (currentIndex === -1 || currentStep === 'done') return null;
  return stepFlow[currentIndex + 1];
}

export function getPromptByStep(step) {
  const prompts = {
    clientName: 'お名前を教えてください',
    businessType: 'どんな事業をされていますか？',
    challenge: 'いま抱えている課題や困りごとはなんですか？',
    goal: '課題を解決したときの理想の状態を教えてください！',
    confirm: 'ご相談内容は上記の通りでお間違いはないすか？？\n（はい／いいえ）\n\n変更したい時は……\n（リセット）',
    done: 'ご相談受付は完了です。ありがとうございました！担当者からの返信をお待ちください。最長３営業日かかる場合もあります。ご容赦ください。'
  };
  return prompts[step] || null;
}
