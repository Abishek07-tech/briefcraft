import { createGeminiClient, getGeminiConfig } from '../config/gemini';

export interface GeminiGenerateOptions {
  prompt: string;
  systemInstruction: string;
  timeoutMs?: number;
}

export type GeminiCaller = (options: GeminiGenerateOptions) => Promise<string>;

export class GeminiServiceError extends Error {
  public readonly isRetryable: boolean;
  public readonly statusCode?: number;

  constructor(message: string, isRetryable = false, statusCode?: number) {
    super(message);
    this.name = 'GeminiServiceError';
    this.isRetryable = isRetryable;
    this.statusCode = statusCode;
  }
}

export async function callGemini(options: GeminiGenerateOptions): Promise<string> {
  const config = getGeminiConfig();
  const client = createGeminiClient(config.apiKey);
  const timeoutMs = options.timeoutMs ?? config.timeoutMs;

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new GeminiServiceError(`Gemini request timed out after ${timeoutMs}ms`, true, 408));
    }, timeoutMs);
  });

  try {
    const response = await Promise.race([
      client.models.generateContent({
        model: config.model,
        contents: options.prompt,
        config: {
          systemInstruction: options.systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      }),
      timeoutPromise,
    ]);

    const text = response.text?.trim();
    if (!text) {
      throw new GeminiServiceError('Gemini returned an empty response.', true);
    }

    return text;
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      throw error;
    }

    const err = error as { status?: number; message?: string };
    const status = err.status;
    const isRateLimit = status === 429;
    const isServerError = status !== undefined && status >= 500;
    const isRetryable = isRateLimit || isServerError;

    throw new GeminiServiceError(
      `Gemini API error: ${err.message || 'Unknown error'}`,
      isRetryable,
      status
    );
  }
}

