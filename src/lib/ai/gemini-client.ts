import { GoogleGenerativeAI } from '@google/generative-ai';
import { getCloudflareContext } from '@opennextjs/cloudflare';

/** Initialize and return a Gemini generative model instance */
export async function getGeminiModel() {
  // Try Cloudflare bindings first, fall back to process.env (local dev / OpenNext mapping)
  let apiKey: string | undefined;
  try {
    const { env } = await getCloudflareContext({ async: true });
    apiKey = (env as unknown as CloudflareEnv).GEMINI_API_KEY;
  } catch {
    // getCloudflareContext unavailable — use process.env
  }
  if (!apiKey) apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash-preview-05-20',
    generationConfig: {
      temperature: 0.7,
      topP: 0.95,
      maxOutputTokens: 65536,
    },
  });
}
