import OpenAI from 'openai'

export interface LLMConfig {
  baseUrl: string
  apiKey: string
  model: string
}

let client: OpenAI | null = null
let currentModel: string = ''

export function initLLM(config: LLMConfig): void {
  client = new OpenAI({
    baseURL: config.baseUrl,
    apiKey: config.apiKey,
  })
  currentModel = config.model
}

export function isLLMAvailable(): boolean {
  return client !== null
}

export async function generate(
  systemPrompt: string,
  userPrompt: string,
  options?: { maxTokens?: number; temperature?: number },
): Promise<string> {
  if (!client) throw new Error('LLM not initialized. Configure llm in AnimaConfig.')

  const response = await client.chat.completions.create({
    model: currentModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: options?.maxTokens ?? 1024,
    temperature: options?.temperature ?? 0.7,
  })

  return response.choices[0]?.message?.content?.trim() ?? ''
}
