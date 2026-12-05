import { DEFAULT_MAX_RETRIES } from '../config/gemini';
import {
  AnalysisOutput,
  AnalysisOutputSchema,
} from '../validators/analysis.schema';
import { validateAndSanitizeEvidence } from './evidence.service';
import {
  callGemini,
  GeminiCaller,
  GeminiServiceError,
} from './gemini.service';

export class AnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AnalysisError';
  }
}

const SYSTEM_INSTRUCTION = `You are BriefReady's requirement analysis engine.
Analyze the client's raw project request and return ONLY valid JSON matching this exact structure:
{
  "projectSummary": "string",
  "confirmedRequirements": [
    {
      "title": "string",
      "description": "string",
      "classification": "CONFIRMED",
      "originalQuote": "exact verbatim substring from the client request",
      "evidenceStatus": "VERIFIED",
      "explanation": "string"
    }
  ],
  "unclearRequirements": [
    {
      "title": "string",
      "description": "string",
      "classification": "UNCLEAR",
      "originalQuote": "exact verbatim substring or null",
      "evidenceStatus": "VERIFIED",
      "explanation": "string"
    }
  ],
  "missingRequirements": [
    {
      "title": "string",
      "description": "string",
      "classification": "MISSING",
      "originalQuote": null,
      "evidenceStatus": "NOT_APPLICABLE",
      "explanation": "string"
    }
  ],
  "vagueWords": [
    {
      "expression": "string",
      "originalQuote": "exact verbatim substring containing the expression",
      "whyVague": "string",
      "clarificationRequired": "string"
    }
  ],
  "warnings": ["string"]
}

Rules:
- CONFIRMED: Explicitly stated, clear functionality supported by a direct verbatim quote from the client request.
- UNCLEAR: Ambiguous or underspecified statements with multiple interpretations.
- MISSING: Important project information not provided by the client (e.g., timeline, budget, payment/delivery methods if omitted).
- Vague words: Detect subjective/unmeasurable terms (e.g., modern, fast, user-friendly, attractive, easy to use, secure, scalable, responsive) ONLY when used vaguely without measurable criteria in context.
- NEVER invent requirements or treat assumptions as confirmed.
- Every originalQuote MUST be an exact, unmodified substring of the client request.`;

function parseJsonSafely(rawText: string): unknown {
  const trimmed = rawText.trim();
  const withoutFences = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  return JSON.parse(withoutFences);
}

export interface AnalyzeRequestOptions {
  caller?: GeminiCaller;
  maxRetries?: number;
}

export async function analyzeClientRequest(
  originalText: string,
  options: AnalyzeRequestOptions = {}
): Promise<AnalysisOutput> {
  if (!originalText || !originalText.trim()) {
    throw new AnalysisError('Client request text cannot be empty.');
  }

  const caller = options.caller ?? callGemini;
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const rawResponse = await caller({
        prompt: `Analyze the following client request:\n\n"""\n${originalText}\n"""`,
        systemInstruction: SYSTEM_INSTRUCTION,
      });

      const parsedJson = parseJsonSafely(rawResponse);
      const validation = AnalysisOutputSchema.safeParse(parsedJson);

      if (!validation.success) {
        throw new AnalysisError(
          `Invalid AI output schema: ${validation.error.issues
            .map((i) => `${i.path.join('.')}: ${i.message}`)
            .join('; ')}`
        );
      }

      return validateAndSanitizeEvidence(originalText, validation.data);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (error instanceof GeminiServiceError && !error.isRetryable) {
        throw lastError;
      }

      if (attempt >= maxRetries) {
        break;
      }
    }
  }

  throw new AnalysisError(
    `AI analysis failed after ${maxRetries + 1} attempt(s): ${lastError?.message ?? 'Unknown error'}`
  );
}

