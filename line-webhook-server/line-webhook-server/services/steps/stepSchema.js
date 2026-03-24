// ✅ stepSchema.js（1ステップごとの期待値を明記）
export const stepSchema = {
  clientName: { type: 'string', required: true },
  email: { type: 'string', required: true, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/ },
  businessType: { type: 'string', required: true, enum: ['製造業', '飲食業', '小売業', 'サービス業'] },
  challenge: { type: 'string', required: true },
  goal: { type: 'string', required: false },

  // ✅ 新たに追加：GPT生成項目も含める
  aiApproach: { type: 'string', required: false },
  proposalList: { type: 'string', required: false },
};
