// ✅ services/googleService.js（Google Sheets / Docs API連携）
// ============================================================

import { google } from 'googleapis';
import { getAuthClient } from '../utils/googleAuth.js'; // 認証処理は別ファイルに切り出し想定

const DOCS_TEMPLATE_ID = process.env.DOCS_TEMPLATE_ID;
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SHEET_NAME = 'データベース'; // 任意のシート名

/**
 * ✅ Google Docsテンプレート複製＆内容差し込み
 * @param {string} title - 作成するドキュメントのタイトル
 * @param {string} summary - 差し込む要約本文
 * @returns {string} - 作成されたドキュメントのURL
 */
export async function createSummaryDoc(title, summary) {
  const auth = await getAuthClient();
  const drive = google.drive({ version: 'v3', auth });
  const docs = google.docs({ version: 'v1', auth });

  try {
    // テンプレートから複製
    const file = await drive.files.copy({
      fileId: DOCS_TEMPLATE_ID,
      requestBody: {
        name: title,
      },
    });

    const documentId = file.data.id;

    // テキスト差し込み（単純置換）
    await docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests: [
          {
            insertText: {
              text: summary,
              location: {
                index: 1,
              },
            },
          },
        ],
      },
    });

    console.log('✅ Google Docs作成成功:', `https://docs.google.com/document/d/${documentId}`);
    return `https://docs.google.com/document/d/${documentId}`;
  } catch (err) {
    console.error('❌ Google Docs作成失敗:', err);
    throw err;
  }
}

/**
 * ✅ Googleスプレッドシートへ要約内容を1行追加
 * @param {string[]} rowValues - シートに追加するデータ（配列）
 */
export async function appendToSheet(rowValues) {
  const auth = await getAuthClient();
  const sheets = google.sheets({ version: 'v4', auth });

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [rowValues],
      },
    });
    console.log('✅ スプレッドシート行追加成功');
  } catch (err) {
    console.error('❌ スプレッドシート追加失敗:', err);
    throw err;
  }
}
