import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function extractEmailsSummary(emailContent: string): Promise<string> {
  try {
    const message = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Jste asistent pro zpracování e-mailů. Analyzujte e-mail a identifikujte:
1. Typ e-mailu (objednávka, reklamace, dotaz, atd.)
2. Důležitost
3. Doporučené kroky`,
        },
        {
          role: 'user',
          content: `Analyzujte tento e-mail:\n\n${emailContent}`,
        },
      ],
      max_tokens: 500,
    });

    return message.choices[0]?.message?.content || 'Chyba při analýze e-mailu.';
  } catch (error) {
    console.error('Email analysis error:', error);
    throw error;
  }
}

export async function generateOrderSummary(orderData: Record<string, unknown>): Promise<string> {
  try {
    const message = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Jste asistent pro generování popisů objednávek. Vytvářejte stručné, profesionální souhrny objednávek pro e-mailovou komunikaci.`,
        },
        {
          role: 'user',
          content: `Vytvořte souhrnný popis objednávky:\n\n${JSON.stringify(orderData, null, 2)}`,
        },
      ],
      max_tokens: 300,
    });

    return message.choices[0]?.message?.content || 'Chyba při generování souhrnu.';
  } catch (error) {
    console.error('Order summary error:', error);
    throw error;
  }
}
