import {
  ClarificationQuestion,
  ClientAnswer,
  Project,
  PublicProjectView,
  RiskItem,
  UserProfile,
} from '../types/brief';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 120000);

  const token = localStorage.getItem('briefcraft_token');

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers ?? {}),
      },
      signal: controller.signal,
      ...options,
    });

    const payload = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      message?: string;
      data?: T;
      pagination?: unknown;
    };

    if (!response.ok) {
      throw new Error(
        payload.message || `Request failed with status ${response.status}`
      );
    }

    return (payload.data !== undefined ? payload.data : payload) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function checkHealth() {
  return request<{ status: string; message: string; timestamp: string }>(
    '/api/health'
  );
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  role?: string;
}): Promise<{ token: string; user: UserProfile }> {
  return request<{ token: string; user: UserProfile }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: UserProfile }> {
  return request<{ token: string; user: UserProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function analyzeText(originalText: string) {
  return request<{ analysis: unknown; prioritisedQuestions: unknown[] }>(
    '/api/analysis',
    {
      method: 'POST',
      body: JSON.stringify({ originalText }),
    }
  );
}

export async function createProject(input: {
  title: string;
  originalText: string;
  description?: string;
  runAnalysis?: boolean;
}): Promise<Project> {
  return request<Project>('/api/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getProjects(params?: {
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'title';
  order?: 'asc' | 'desc';
}): Promise<Project[]> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  if (params?.sortBy) qs.set('sortBy', params.sortBy);
  if (params?.order) qs.set('order', params.order);
  const query = qs.toString();
  return request<Project[]>(`/api/projects${query ? `?${query}` : ''}`);
}

export async function getProjectById(id: string): Promise<Project> {
  return request<Project>(`/api/projects/${id}`);
}

export async function updateProjectBrief(
  id: string,
  input: { content?: string; checklist?: string[] }
): Promise<Project> {
  return request<Project>(`/api/projects/${id}/brief`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteProject(id: string): Promise<void> {
  await request<unknown>(`/api/projects/${id}`, { method: 'DELETE' });
}

export async function createShareToken(
  id: string
): Promise<{ shareToken: string; expiresAt: string }> {
  return request<{ shareToken: string; expiresAt: string }>(
    `/api/projects/${id}/share-token`,
    { method: 'POST' }
  );
}

export async function revokeShareToken(id: string): Promise<void> {
  await request<unknown>(`/api/projects/${id}/share-token`, {
    method: 'DELETE',
  });
}

export async function getProjectQuestions(
  id: string
): Promise<ClarificationQuestion[]> {
  return request<ClarificationQuestion[]>(
    `/api/client/projects/${id}/questions`
  );
}

export async function getClientAnswers(id: string): Promise<ClientAnswer[]> {
  return request<ClientAnswer[]>(`/api/client/projects/${id}/answers`);
}

export async function submitClientAnswer(
  id: string,
  input: {
    pointId: string;
    question: string;
    quote?: string;
    status: 'Confirmed' | 'Answered';
    answerText: string;
  }
): Promise<ClientAnswer> {
  return request<ClientAnswer>(`/api/client/projects/${id}/answers`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getPublicProjectByToken(
  token: string
): Promise<PublicProjectView> {
  return request<PublicProjectView>(`/api/client/public/${token}`);
}

export async function submitPublicClientReview(
  token: string,
  answers: { pointId: string; question: string; answerText: string }[],
  requirementDecisions: {
    pointId: string;
    decision: 'Confirmed' | 'Changes Requested' | 'Rejected';
    comment?: string;
  }[] = []
): Promise<{ status: string; reviewStatus: string }> {
  return request<{ status: string; reviewStatus: string }>(
    `/api/client/public/${token}/approve`,
    {
      method: 'POST',
      body: JSON.stringify({ answers, requirementDecisions }),
    }
  );
}

export async function generateProjectRisks(id: string): Promise<RiskItem[]> {
  return request<RiskItem[]>(`/api/projects/${id}/risks/generate`, {
    method: 'POST',
  });
}

export async function updateRiskStatus(
  id: string,
  riskId: string,
  resolutionStatus: 'Open' | 'Resolved'
): Promise<RiskItem[]> {
  return request<RiskItem[]>(`/api/projects/${id}/risks/${riskId}`, {
    method: 'PATCH',
    body: JSON.stringify({ resolutionStatus }),
  });
}

export async function reviseRequirement(
  id: string,
  pointId: string,
  updates: { topic?: string; note?: string }
): Promise<Project> {
  return request<Project>(`/api/projects/${id}/requirements/${pointId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
}

export interface TranslationResult {
  detectedSourceLanguage: string;
  targetLanguage: string;
  originalText: string;
  translatedText: string;
}

export async function getSupportedLanguages(): Promise<SupportedLanguage[]> {
  return request<SupportedLanguage[]>('/api/translations/languages');
}

export async function translateText(input: {
  text: string;
  targetLanguage: string;
  sourceLanguage?: string;
}): Promise<TranslationResult> {
  return request<TranslationResult>('/api/translations/translate', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateProjectLanguages(
  id: string,
  input: { freelancerLanguage?: string; clientLanguage?: string }
): Promise<{ freelancerLanguage: string; clientLanguage: string }> {
  return request<{ freelancerLanguage: string; clientLanguage: string }>(
    `/api/translations/projects/${id}/languages`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
}

export async function translateProjectBrief(
  id: string,
  targetLanguage: string
): Promise<TranslationResult> {
  return request<TranslationResult>(
    `/api/translations/projects/${id}/translate-brief`,
    {
      method: 'POST',
      body: JSON.stringify({ targetLanguage }),
    }
  );
}
