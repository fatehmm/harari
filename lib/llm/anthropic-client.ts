export type AnthropicRequest = {
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
};

export async function callAnthropic({
  apiKey,
  model,
  systemPrompt,
  userPrompt,
}: AnthropicRequest): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 512,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Anthropic error: ${res.status} ${text}`);
  }
  const json = await res.json();
  // messages[].content[] -> take first text block
  const content = json.content?.[0]?.text ?? '';
  return content;
}
