export type OpenAIRequest = {
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
};

export async function callOpenAI({
  apiKey,
  model,
  systemPrompt,
  userPrompt,
}: OpenAIRequest): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${text}`);
  }
  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? '';
}
