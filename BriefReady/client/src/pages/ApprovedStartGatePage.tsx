import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ClarityMeter } from '../components/common/ClarityMeter';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { useProject } from '../hooks/useProject';
import { createShareToken, getClientAnswers, revokeShareToken } from '../services/api';
import { ClientAnswer } from '../types/brief';
import { calculateClarityScore } from '../utils/clarityScore';

export function ApprovedStartGatePage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error, reload } = useProject(id);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [answers, setAnswers] = useState<ClientAnswer[]>([]);
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  const loadAnswers = () => {
    if (!id) return;
    getClientAnswers(id)
      .then(setAnswers)
      .catch(() => setAnswers([]));
  };

  useEffect(() => {
    loadAnswers();
    const onFocus = () => {
      loadAnswers();
      void reload();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [id]);

  if (loading) return <LoadingState label="Loading approval gate..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load approval gate"
        description={error || 'Project not found.'}
      />
    );
  }

  const points = project.analysis?.points ?? [];
  const confirmedCount = points.filter((p) => p.clientStatus === 'Confirmed').length;
  const changesCount = points.filter((p) => p.clientStatus === 'Changes Requested').length;
  const rejectedCount = points.filter((p) => p.clientStatus === 'Rejected').length;
  const activity = project.activityLog ?? [];
  const clarity = calculateClarityScore(project, answers.length);

  const handleGenerate = async () => {
    if (!id) return;
    setBusy(true);
    try {
      const res = await createShareToken(id);
      const url = `${window.location.origin}/review/${res.shareToken}`;
      setShareUrl(url);
      showToast('Secure client review link generated.', 'success');
      void reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to generate link', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async () => {
    if (!id) return;
    setBusy(true);
    try {
      await revokeShareToken(id);
      setShareUrl(null);
      showToast('Share link revoked.', 'info');
      void reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to revoke link', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-2xl font-bold">
            Approved Brief &amp; Start Gate
          </h1>
          <p className="text-sm text-text-secondary">
            Track client review status, requirement confirmations, and submitted answers.
          </p>
        </div>
        <Badge variant={project.status === 'confirmed' ? 'confirmed' : 'info'}>
          {project.reviewStatus || project.status}
        </Badge>
      </div>

      <ClarityMeter result={clarity} />

      {/* Client Review Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 space-y-1">
          <span className="text-xs text-text-secondary">Confirmed</span>
          <p className="font-headline text-2xl font-bold text-success tabular-nums">
            {confirmedCount} / {points.length}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-xs text-text-secondary">Changes Requested</span>
          <p className="font-headline text-2xl font-bold text-warning tabular-nums">
            {changesCount}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-xs text-text-secondary">Rejected</span>
          <p className="font-headline text-2xl font-bold text-danger tabular-nums">
            {rejectedCount}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-xs text-text-secondary">Questions Answered</span>
          <p className="font-headline text-2xl font-bold text-primary tabular-nums">
            {answers.length}
          </p>
        </Card>
      </div>

      <Card className="space-y-4">
        <h2 className="font-headline text-lg font-bold">Client Review Link</h2>
        <p className="text-sm text-text-secondary">
          Share this cryptographically secure link with your client. Only the brief,
          requirements, clarification questions, and their answers are visible.
        </p>

        {shareUrl && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-surface border border-outline-subtle">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 bg-transparent text-xs font-mono text-text-main focus:outline-none"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                void navigator.clipboard.writeText(shareUrl);
                showToast('Copied link to clipboard!', 'success');
              }}
            >
              <Icon name="content_copy" className="text-sm" />
              <span>Copy</span>
            </Button>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={handleGenerate} disabled={busy}>
            <Icon name="link" className="text-base" />
            <span>{shareUrl ? 'Regenerate Link' : 'Generate Client Link'}</span>
          </Button>
          {project.shareToken && !project.shareTokenRevoked && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleRevoke}
              disabled={busy}
            >
              <Icon name="block" className="text-base" />
              <span>Revoke Link</span>
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={() => window.print()}
          >
            <Icon name="picture_as_pdf" className="text-base" />
            <span>Export Signed Brief (PDF)</span>
          </Button>
          <Button
            type="button"
            disabled={!clarity.isReadyToStart}
            onClick={() =>
              showToast('Project cleared! Clarity gate passed (85%+).', 'success')
            }
          >
            <Icon name={clarity.isReadyToStart ? 'rocket_launch' : 'lock'} className="text-base" />
            <span>
              {clarity.isReadyToStart
                ? 'Start Project'
                : `Start Locked (${clarity.score}% / 85%)`}
            </span>
          </Button>
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-lg font-bold">Client Submitted Answers</h2>
          <div className="flex items-center gap-2">
            <Badge variant={answers.length > 0 ? 'confirmed' : 'neutral'}>
              {answers.length} {answers.length === 1 ? 'Response' : 'Responses'}
            </Badge>
            <Button type="button" variant="secondary" onClick={loadAnswers}>
              <Icon name="refresh" className="text-sm" />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {answers.length === 0 ? (
          <p className="text-sm text-text-secondary">
            No client responses submitted yet. Once your client fills out the review
            link, their answers will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {answers.map((ans, idx) => (
              <div
                key={ans._id ?? idx}
                className="p-4 rounded-lg bg-surface border border-outline-subtle space-y-1.5"
              >
                <p className="text-xs font-semibold text-text-secondary">{ans.question}</p>
                <p className="text-sm text-text-main">{ans.answerText}</p>
                <span className="block text-[11px] font-mono text-text-muted">
                  Answered {new Date(ans.answeredAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {activity.length > 0 && (
        <Card className="space-y-3">
          <h2 className="font-headline text-lg font-bold">Activity Timeline</h2>
          <ul className="space-y-2 text-xs">
            {[...activity].reverse().map((ev, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between py-2 border-b border-outline-subtle last:border-b-0"
              >
                <div>
                  <span className="font-semibold text-text-main">{ev.actor}: </span>
                  <span className="text-text-secondary">{ev.details}</span>
                </div>
                <span className="font-mono text-text-muted">
                  {new Date(ev.timestamp).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
