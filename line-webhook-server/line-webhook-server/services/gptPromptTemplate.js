// ✅ GPTプロンプト構築用テンプレート（gptPromptTemplate.js）

/**
 * 🔧 LINE Bot用ヒアリング情報から構造化プロンプトを生成
 * @param {Object} answers - ユーザーのヒアリング回答
 * @returns {string} - GPT用のプロンプト（JSON構造返却を求める）
 */
export function buildGPTPrompt(answers) {
  return `
以下は中小企業の事業者から得られたヒアリング内容です。
この情報をもとに、業務課題の本質を丁寧に要約し、
その上で以下3つの項目を JSON形式で構造化して出力してください。

【求める出力形式】
{
  "summary": "全体をわかりやすく要約した内容（300字以内）",
  "aiApproach": "AIやデジタルツールの活用による方向性（1文〜2文）",
  "proposalList": [
    "具体的な提案1",
    "具体的な提案2",
    "具体的な提案3"
  ]
}

※出力は純粋なJSON形式のみで返してください（前置きや説明文は不要です）。
※すべての項目（summary, aiApproach, proposalList）を必ず含めてください。

【事業者情報】
名前: ${answers.clientName}
メール: ${answers.email}
業種: ${answers.businessType}
現在の課題: ${answers.challenge}
今後の目標: ${answers.goal || '（未記入）'}

よろしくお願いします。
  `.trim();
}

  