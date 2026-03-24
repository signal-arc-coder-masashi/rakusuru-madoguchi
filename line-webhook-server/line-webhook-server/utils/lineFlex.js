// ✅ lineFlex.js

/**
 * Flexメッセージを返信する共通関数
 * @param {Object} client - LINE Messaging APIクライアント
 * @param {string} replyToken - 応答用トークン
 * @param {string} altText - 通常メッセージ用代替テキスト
 * @param {Object} contents - Flexメッセージ本体
 */
export async function replyFlex(client, replyToken, altText, contents) {
  try {
    await client.replyMessage(replyToken, [
      {
        type: 'flex',
        altText,
        contents,
      },
    ]);
  } catch (error) {
    console.error('❌ replyFlexエラー:', error.message || error);
  }
}

/**
 * お問合せ導線のFlexメッセージを返す
 * @param {string} displayName - ユーザー表示名（任意）
 * @param {string} accountName - Bot名やサービス名（任意）
 * @returns {Object} - Flexメッセージ（バブル形式）
 */
export function greetingWithChoicesFlex(displayName = 'お客様', accountName = 'ラクする窓口') {
  return {
    type: 'bubble',
    size: 'mega',
    body: {
      type: 'box',
      layout: 'vertical',
      spacing: 'md',
      contents: [
        {
          type: 'text',
          text: `${displayName} さん`,
          weight: 'bold',
          size: 'lg',
          color: '#0F5132',
        },
        {
          type: 'text',
          text: `${accountName} へのお問合せありがとうございます！`,
          wrap: true,
          size: 'sm',
          color: '#198754',
        },
        {
          type: 'text',
          text: `まずは状況をお聞かせください。`,
          wrap: true,
          size: 'sm',
          color: '#333333',
        },
        {
          type: 'text',
          text: `👉 『問合せ』か『相談』、どちらかお選びください！`,
          wrap: true,
          size: 'sm',
          color: '#0D6EFD',
        },
        {
          type: 'text',
          text: `🔁「リセット」または「仕切り直し」と送ると最初からやり直せます。`,
          wrap: true,
          size: 'xs',
          color: '#888888',
          margin: 'md',
        },
        {
          type: 'box',
          layout: 'horizontal',
          spacing: 'sm',
          margin: 'md',
          contents: [
            {
              type: 'button',
              action: {
                type: 'message',
                label: '問合せ',
                text: '問合せ',
              },
              style: 'primary',
              color: '#0d6efd',
            },
            {
              type: 'button',
              action: {
                type: 'message',
                label: '相談',
                text: '相談',
              },
              style: 'secondary',
              color: '#198754',
            },
          ],
        },
      ],
    },
    styles: {
      body: {
        backgroundColor: '#F0F9FF',
      },
    },
  };
}

/**
 * 提案書を表示するFlexメッセージ（提案Docs URL付き）
 * @param {string} docUrl - Google DocsのURL
 * @returns {Object} - Flex Messageオブジェクト（バブル）
 */
export function buildProposalFlex(docUrl) {
  return {
    type: 'bubble',
    hero: {
      type: 'image',
      url: 'https://storage.googleapis.com/line-bot-assets/doc-thumbnail.png',
      size: 'full',
      aspectRatio: '16:9',
      aspectMode: 'cover',
    },
    body: {
      type: 'box',
      layout: 'vertical',
      spacing: 'md',
      contents: [
        {
          type: 'text',
          text: '📄 ご提案書が完成しました！',
          weight: 'bold',
          size: 'lg',
          wrap: true,
        },
        {
          type: 'text',
          text: '以下のボタンからご確認いただけます。',
          size: 'sm',
          color: '#888888',
          wrap: true,
        },
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        {
          type: 'button',
          style: 'primary',
          color: '#0d6efd',
          action: {
            type: 'uri',
            label: '内容を確認する',
            uri: docUrl,
          },
        },
      ],
      flex: 0,
    },
    styles: {
      body: {
        backgroundColor: '#ffffff',
      },
    },
  };
}

/**
 * 複数の提案書をカルーセルで返す（将来拡張用）
 * @param {string[]} docUrls - 提案DocsのURLリスト
 * @returns {Object} - Flex Carouselメッセージ
 */
export function buildProposalCarousel(docUrls = []) {
  return {
    type: 'carousel',
    contents: docUrls.map((url) => buildProposalFlex(url)),
  };
}
