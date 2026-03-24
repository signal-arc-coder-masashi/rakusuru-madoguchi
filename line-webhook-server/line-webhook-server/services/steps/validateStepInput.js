
  // ✅ validator.js（stepに応じた入力チェック）
import { stepSchema } from './stepSchema.js';

export function validateStepInput(step, userInput) {
  const schema = stepSchema[step];
  if (!schema) return { valid: false, message: '未定義のステップです' };

  if (schema.required && !userInput) {
    return { valid: false, message: '必須入力が未入力です' };
  }

  if (schema.type && typeof userInput !== schema.type) {
    return { valid: false, message: `入力は${schema.type}型である必要があります` };
  }

  if (schema.pattern && !schema.pattern.test(userInput)) {
    return { valid: false, message: '形式が正しくありません（例：メールアドレス）' };
  }

  if (schema.enum && !schema.enum.includes(userInput)) {
    return { valid: false, message: `次のいずれかを選択してください: ${schema.enum.join(', ')}` };
  }

  return { valid: true };
}

