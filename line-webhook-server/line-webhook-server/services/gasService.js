import axios from 'axios';

/**
 * GASに構造化データをPOST送信し、Docs URLを受け取る
 * @param {Object} data - 必須項目: summary, userId, rawAnswers
 * @returns {Promise<Object>} - GASからのレスポンス（documentUrl含む）
 */
export async function sendToGAS(data) {
  try {
    console.log('🚀 sendToGAS 処理開始:', data);

    // ✅ データバリデーション
    if (!data || typeof data !== 'object') {
      throw new Error('❌ data はオブジェクト型である必要があります');
    }

    const { summary, userId, rawAnswers } = data;

    if (
      !summary || typeof summary !== 'string' || !summary.trim() ||
      !userId || typeof userId !== 'string' || !userId.trim() ||
      !rawAnswers || typeof rawAnswers !== 'object' || Object.keys(rawAnswers).length === 0
    ) {
      throw new Error('❌ GAS送信失敗: summary, userId, rawAnswers に不備があります');
    }

    // ✅ rawAnswersから項目抽出
    const {
      clientName = '',
      industry = '',
      problem = '',
      goal = '',
      aiApproach = '',
      proposalList = ''
    } = rawAnswers;

    const proposalText = Array.isArray(proposalList)
      ? proposalList.join(', ')
      : proposalList || '';

    // ✅ Payload整形
    const payload = {
      summary,
      userId,
      clientName,
      businessType: industry,
      challenge: problem,
      goal,
      aiApproach,
      proposalList: proposalText,
      rawAnswers
    };

    // ✅ GAS_URL 環境変数確認
    const GAS_URL = process.env.GAS_URL;
    if (!GAS_URL) {
      throw new Error('❌ GAS_URL が未定義です（.envを確認）');
    }
    console.log('✅ GAS_URL 読み込み成功:', GAS_URL);

    // ✅ POST送信
    const response = await axios.post(GAS_URL, payload, {
      headers: { 'Content-Type': 'application/json' }
    });

    const { status, statusText, data: responseData } = response;

    console.log('✅ GAS送信成功:', {
      status,
      statusText,
      responseData
    });

    if (!responseData?.docUrl) {
      console.warn('⚠️ GASレスポンスに docUrl が含まれていません');
    } else {
      console.log('📄 提案書URL:', responseData.docUrl);
    }

    return {
      docUrl: responseData.docUrl,
      folderUrl: responseData.folderUrl,
      ...responseData,
    };

  } catch (err) {
    console.error('❌ GAS送信エラー:', err.response?.data || err.message);
    throw err;
  }
}
