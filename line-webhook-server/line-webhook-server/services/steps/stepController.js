async function handleHearingStep(event, client, session) {
    const { userId } = event.source;
    const text = event.message.text?.trim();
    const step = session.step;
    const answers = session.answers || {};
  
    if (step === 'clientName') {
      answers.clientName = text;
      session.step = 'businessType';
      session.answers = answers;
      await updateUserSession(userId, session);
      return await replyText(client, event.replyToken, `ありがとうございます、${text}さん。事業の内容を教えてください。`);
    }
  
    if (step === 'businessType') {
      answers.businessType = text;
      session.step = 'challenge';
      session.answers = answers;
      await updateUserSession(userId, session);
      return await replyText(client, event.replyToken, '今抱えている課題やお困りごとをお聞かせください。');
    }
  
    if (step === 'challenge') {
      answers.challenge = text;
      session.step = null; // 終了
      session.answers = answers;
      await updateUserSession(userId, session);
  
      // サマリー返信（任意）
      return await replyText(client, event.replyToken, `ありがとうございます。\n\n▼確認内容\n名前: ${answers.clientName}\n事業内容: ${answers.businessType}\n課題: ${answers.challenge}\n\n内容をもとに、後ほどこちらからご連絡いたします。`);
    }
  
    // 想定外ステップ
    return await replyText(client, event.replyToken, '申し訳ありません、入力内容をもう一度ご確認いただけますか？');
  }
  