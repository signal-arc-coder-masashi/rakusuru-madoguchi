// ✅ utils/googleAuth.js：Google API用サービスアカウント認証
import { google } from 'googleapis';

export async function getAuthClient() {
  return new google.auth.GoogleAuth({
    scopes: [
      'https://www.googleapis.com/auth/drive',
      'https://www.googleapis.com/auth/documents',
      'https://www.googleapis.com/auth/spreadsheets',
    ],
  }).getClient();
}
