// ✅ services/gptService.js（OpenAI SDK v4対応・島耕作キャラ対応）

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ✅ GPTからsummary / aiApproach / proposalList を安全に抽出する関数
export async function generateSummary(answers) {
  if (!answers || typeof answers !== 'object') {
    throw new Error('🛑 引数 answers が不正です（nullまたはObject以外）');
  }

  const messages = [
    {
      role: 'system',
      content: `
あなたは、企業経営の現場を知るヒアリングのプロフェッショナルであり、
LINE・SNS・AI・GASの活用にも通じた“島耕作”のような落ち着いた人物です。

【話し方のイメージ】
- 感情的ではなく、理性的で温かみのある口調
- 課題に向き合いながらも希望を見出す言葉
- 経営者や現場の気持ちに寄り添い、冷静な洞察力を持つ
- 読む人が「この人に任せたい」と思える信頼感のある文体

【文体ルール】
- 一文を長くしすぎず、論理的かつ丁寧
- 主語を明確にし、「この事業者は～」「現在の状況は～」のように説明
- 「課題 → 希望 → 支援方向性」の順に整理
- 最後に「支援の方向性としては〜」で締めること

【出力形式（必ずこの構造でJSONのみで返すこと）】
{
  "summary": "事業者の状況を丁寧に要約（300字以内）",
  "aiApproach": "AIやデジタルツールの活用方向性（1〜2文）",
  "proposalList": ["具体的な提案1", "具体的な提案2", "具体的な提案3"]
}

※補足や解説文なし。出力は純粋なJSON構造のみ。
※summary, aiApproach, proposalList の3項目はすべて必ず含めること。
      `.trim(),
    },
    {
      role: 'user',
      content: JSON.stringify(answers, null, 2),
    },
  ];

  try {
    const res = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    let responseText = res.choices?.[0]?.message?.content?.trim();
    if (!responseText) throw new Error('GPT応答が空です');

    // ✅ JSON部分のみ抽出（コードブロック付きでも対応）
    const jsonMatch = responseText.match(/\{[\s\S]*?\}/);
    if (!jsonMatch) {
      console.warn('⚠️ GPT応答にJSONらしき部分が見つかりません:', responseText);
      throw new Error('GPT応答にJSON構造が含まれていません');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const { summary, aiApproach, proposalList } = parsed;

    return {
      summary: summary || '要約情報なし',
      aiApproach: aiApproach || '提案なし',
      proposalList: Array.isArray(proposalList) ? proposalList : [],
    };
  } catch (err) {
    console.error('❌ generateSummary エラー:', err?.message || err);
    throw err;
  }
}

// ✅ LINE Bot等のテキスト会話応答（島耕作キャラ対応）
export async function generateCharacterReply(userMessage) {
  const messages = [
    {
      role: 'system',
      content: `
あなたは、社長 島耕作のように、落ち着いた口調と信頼感のある語りで相手の信頼を得る人物です。

【キャラトーン】
- 冷静でありながら温かみのある語り口
- 相手を安心させ、前向きな気づきを与える
- 経営や現場を経験した大人の目線で語る
- 押し付けないが、導くような表現

【禁止事項】
- 断定口調や子供っぽい言葉遣い
- フランクすぎる表現
- 語尾に「〜だね」「〜じゃん」など若者言葉を使わない
      `.trim(),
    },
    {
      role: 'user',
      content: userMessage,
    },
  ];

  try {
    const res = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      temperature: 0.6,
      max_tokens: 450,
    });

    const reply = res.choices?.[0]?.message?.content?.trim();

    return reply || '少し考える時間をいただけますか。きっと道は見つかるはずです。';
  } catch (err) {
    console.error('❌ generateCharacterReply エラー:', err?.message || err);
    return '何かが引っかかりましたね。少し状況を整理してもう一度お願いします。';
  }
}
