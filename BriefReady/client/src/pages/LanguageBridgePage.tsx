import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { useProject } from '../hooks/useProject';
import {
  getSupportedLanguages,
  SupportedLanguage,
  translateProjectBrief,
  translateText,
  TranslationResult,
  updateProjectLanguages,
} from '../services/api';

export function LanguageBridgePage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error } = useProject(id);
  const [languages, setLanguages] = useState<SupportedLanguage[]>([]);
  const [freelancerLang, setFreelancerLang] = useState('en');
  const [clientLang, setClientLang] = useState('ta');
  const [savingLangs, setSavingLangs] = useState(false);

  const [briefTranslation, setBriefTranslation] = useState<TranslationResult | null>(null);
  const [translatingBrief, setTranslatingBrief] = useState(false);

  const [messageInput, setMessageInput] = useState('');
  const [msgTargetLang, setMsgTargetLang] = useState('ta');
  const [msgTranslation, setMsgTranslation] = useState<TranslationResult | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [translatingMsg, setTranslatingMsg] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    getSupportedLanguages()
      .then(setLanguages)
      .catch(() => setLanguages([]));
  }, []);

  if (loading) return <LoadingState label="Loading Language Bridge..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load Language Bridge"
        description={error || 'Project not found.'}
      />
    );
  }

  const handleSaveLanguages = async () => {
    if (!id) return;
    setSavingLangs(true);
    try {
      await updateProjectLanguages(id, {
        freelancerLanguage: freelancerLang,
        clientLanguage: clientLang,
      });
      showToast('Language preferences saved.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save preferences', 'error');
    } finally {
      setSavingLangs(false);
    }
  };

  const handleTranslateBrief = async () => {
    if (!id) return;
    setTranslatingBrief(true);
    try {
      const res = await translateProjectBrief(id, clientLang);
      setBriefTranslation(res);
      showToast('Brief translated (original preserved).', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Translation failed', 'error');
    } finally {
      setTranslatingBrief(false);
    }
  };

  const handleTranslateMessage = async () => {
    if (!messageInput.trim()) {
      showToast('Enter a message to translate.', 'error');
      return;
    }
    setTranslatingMsg(true);
    try {
      const res = await translateText({
        text: messageInput,
        targetLanguage: msgTargetLang,
      });
      setMsgTranslation(res);
      setShowOriginal(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Message translation failed', 'error');
    } finally {
      setTranslatingMsg(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">
          Language Bridge — Multilingual Workspace
        </h1>
        <p className="text-sm text-text-secondary">
          Translate briefs, clarification questions, and messages while preserving technical terms and original content.
        </p>
      </div>

      {/* Language Preferences */}
      <Card className="space-y-4">
        <h2 className="font-headline text-lg font-bold">Participant Language Preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Freelancer Preferred Language</span>
            <select
              value={freelancerLang}
              onChange={(e) => setFreelancerLang(e.target.value)}
              className="rounded-lg border border-outline-subtle bg-surface-card px-3 py-2 text-sm"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Client Preferred Language</span>
            <select
              value={clientLang}
              onChange={(e) => setClientLang(e.target.value)}
              className="rounded-lg border border-outline-subtle bg-surface-card px-3 py-2 text-sm"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </label>
        </div>
        <Button type="button" onClick={handleSaveLanguages} disabled={savingLangs}>
          <Icon name="save" className="text-base" />
          <span>{savingLangs ? 'Saving...' : 'Save Language Preferences'}</span>
        </Button>
      </Card>

      {/* Project Brief Translation */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-lg font-bold">Project Brief Translation</h2>
            <p className="text-xs text-text-secondary">
              Side-by-side comparison. Original brief is never overwritten.
            </p>
          </div>
          <Button type="button" onClick={handleTranslateBrief} disabled={translatingBrief}>
            <Icon name="translate" className="text-base" />
            <span>{translatingBrief ? 'Translating...' : `Translate Brief to ${clientLang.toUpperCase()}`}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-surface border border-outline-subtle space-y-2">
            <Badge variant="neutral">Original Brief</Badge>
            <p className="text-sm text-text-main whitespace-pre-wrap">
              {project.brief?.content || project.originalText}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-primary-container/20 border border-outline space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="info">
                {briefTranslation
                  ? `Translated (${briefTranslation.detectedSourceLanguage} → ${briefTranslation.targetLanguage})`
                  : 'Translation Preview'}
              </Badge>
              {briefTranslation && (
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(briefTranslation.translatedText);
                    showToast('Copied translated brief!', 'success');
                  }}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Copy
                </button>
              )}
            </div>
            <p className="text-sm text-text-main whitespace-pre-wrap">
              {briefTranslation
                ? briefTranslation.translatedText
                : 'Click "Translate Brief" to generate a meaning-preserving translation.'}
            </p>
          </div>
        </div>
      </Card>

      {/* Message Translator */}
      <Card className="space-y-4">
        <h2 className="font-headline text-lg font-bold">Client / Freelancer Message Translator</h2>
        <textarea
          rows={3}
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          placeholder="Paste a client or freelancer message (any language, including technical terms like React, API, AWS)..."
          className="w-full rounded-lg border border-outline-subtle bg-surface-card p-3 text-sm focus:border-primary focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={msgTargetLang}
            onChange={(e) => setMsgTargetLang(e.target.value)}
            className="rounded-lg border border-outline-subtle bg-surface-card px-3 py-2 text-sm"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                Translate to: {l.name}
              </option>
            ))}
          </select>
          <Button type="button" onClick={handleTranslateMessage} disabled={translatingMsg}>
            <Icon name="translate" className="text-base" />
            <span>{translatingMsg ? 'Translating...' : 'Translate Message'}</span>
          </Button>
          {msgTranslation && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowOriginal((prev) => !prev)}
            >
              <span>{showOriginal ? 'Show Translation' : 'Show Original'}</span>
            </Button>
          )}
        </div>

        {msgTranslation && (
          <div className="p-4 rounded-lg bg-surface border border-outline-subtle space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="info">
                {showOriginal
                  ? `Original (${msgTranslation.detectedSourceLanguage})`
                  : `Translated (${msgTranslation.detectedSourceLanguage} → ${msgTranslation.targetLanguage})`}
              </Badge>
            </div>
            <p className="text-sm text-text-main whitespace-pre-wrap">
              {showOriginal ? msgTranslation.originalText : msgTranslation.translatedText}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

