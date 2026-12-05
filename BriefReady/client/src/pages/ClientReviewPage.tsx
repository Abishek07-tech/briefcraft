import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { getPublicProjectByToken, submitPublicClientReview } from '../services/api';
import { PublicProjectView } from '../types/brief';

type DecisionType = 'Confirmed' | 'Changes Requested' | 'Rejected';

export function ClientReviewPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<PublicProjectView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [decisions, setDecisions] = useState<Record<string, DecisionType>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [approved, setApproved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!token) return;
    getPublicProjectByToken(token)
      .then((res) => {
        setData(res);
        if (res.status === 'confirmed' || res.reviewStatus === 'Fully Confirmed') {
          setApproved(true);
        }
        const prefilled: Record<number, string> = {};
        res.questions.forEach((q, idx) => {
          const match = res.answers.find(
            (a) => a.pointId === `q_${idx + 1}` || a.question === q.text
          );
          if (match) prefilled[idx] = match.answerText;
        });
        setResponses(prefilled);

        const preDecs: Record<string, DecisionType> = {};
        const preComms: Record<string, string> = {};
        (res.points ?? []).forEach((pt) => {
          if (pt.clientStatus && pt.clientStatus !== 'Pending') {
            preDecs[pt.pointId] = pt.clientStatus as DecisionType;
          }
          if (pt.clientComment) {
            preComms[pt.pointId] = pt.clientComment;
          }
        });
        setDecisions(preDecs);
        setComments(preComms);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Invalid or expired link')
      )
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <LoadingState label="Loading client review..." />;
  if (error || !data) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <EmptyState
            icon="lock"
            title="Review link unavailable"
            description={error || 'This share link is invalid, expired, or revoked.'}
          />
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      const answers = data.questions.map((q, idx) => ({
        pointId: `q_${idx + 1}`,
        question: q.text,
        answerText: responses[idx] ?? '',
      }));

      const requirementDecisions = (data.points ?? [])
        .filter((pt) => decisions[pt.pointId])
        .map((pt) => ({
          pointId: pt.pointId,
          decision: decisions[pt.pointId],
          comment: comments[pt.pointId] ?? '',
        }));

      const res = await submitPublicClientReview(token, answers, requirementDecisions);
      setApproved(res.reviewStatus === 'Fully Confirmed' || res.status === 'confirmed');
      showToast(`Review saved (${res.reviewStatus}).`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const points = data.points ?? [];
  const confirmedCount = points.filter((p) => decisions[p.pointId] === 'Confirmed').length;
  const changesCount = points.filter((p) => decisions[p.pointId] === 'Changes Requested').length;

  return (
    <div className="min-h-screen bg-surface py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-primary font-semibold">
              BRIEFCRAFT AI — CLIENT REVIEW
            </span>
            <h1 className="font-headline text-2xl font-bold text-text-main mt-1">
              {data.title}
            </h1>
          </div>
          <Badge variant={approved ? 'confirmed' : 'info'}>
            {data.reviewStatus || (approved ? 'Approved' : 'Awaiting Review')}
          </Badge>
        </div>

        <Card className="space-y-3">
          <h2 className="font-headline text-lg font-bold">Project Brief Summary</h2>
          <p className="text-sm text-text-secondary whitespace-pre-wrap">
            {data.brief?.content || 'No brief summary provided.'}
          </p>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {points.length > 0 && (
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-lg font-bold">Requirements Review</h2>
                <span className="text-xs font-mono text-text-secondary">
                  {confirmedCount}/{points.length} Confirmed
                  {changesCount > 0 ? ` · ${changesCount} Changes` : ''}
                </span>
              </div>
              <div className="space-y-4">
                {points.map((pt) => {
                  const dec = decisions[pt.pointId];
                  return (
                    <div
                      key={pt.pointId}
                      className="p-4 rounded-lg bg-surface border border-outline-subtle space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-sm text-text-main">{pt.topic}</h3>
                          <p className="text-xs text-text-secondary mt-0.5">{pt.note}</p>
                        </div>
                        <Badge variant={pt.label === 'Confirmed' ? 'confirmed' : 'unclear'}>
                          {pt.label}
                        </Badge>
                      </div>
                      {pt.quote && (
                        <blockquote className="text-xs font-mono bg-surface-card p-2 rounded border border-outline-subtle text-text-secondary">
                          &ldquo;{pt.quote}&rdquo;
                        </blockquote>
                      )}
                      <div className="flex flex-wrap gap-2">
                        {(['Confirmed', 'Changes Requested', 'Rejected'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setDecisions((prev) => ({ ...prev, [pt.pointId]: opt }))
                            }
                            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                              dec === opt
                                ? opt === 'Confirmed'
                                  ? 'bg-success text-white'
                                  : opt === 'Changes Requested'
                                    ? 'bg-warning text-white'
                                    : 'bg-danger text-white'
                                : 'bg-surface-card border border-outline-subtle text-text-secondary hover:bg-surface-subtle'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {(dec === 'Changes Requested' || dec === 'Rejected') && (
                        <input
                          type="text"
                          value={comments[pt.pointId] ?? ''}
                          onChange={(e) =>
                            setComments((prev) => ({
                              ...prev,
                              [pt.pointId]: e.target.value,
                            }))
                          }
                          placeholder="Add clarification or requested change..."
                          className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          <Card className="space-y-4">
            <h2 className="font-headline text-lg font-bold">
              Clarification Questions
            </h2>
            {data.questions.length === 0 ? (
              <p className="text-sm text-text-secondary">
                No open questions—ready for your approval.
              </p>
            ) : (
              data.questions.map((q, idx) => (
                <div
                  key={idx}
                  className="space-y-2 pt-2 border-t border-outline-subtle first:border-t-0 first:pt-0"
                >
                  <p className="text-sm font-semibold text-text-main">{q.text}</p>
                  <textarea
                    rows={2}
                    value={responses[idx] ?? ''}
                    onChange={(e) =>
                      setResponses((prev) => ({ ...prev, [idx]: e.target.value }))
                    }
                    placeholder="Your answer..."
                    className="w-full rounded-lg border border-outline-subtle bg-surface-card p-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </div>
              ))
            )}
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting}>
              <Icon name="check_circle" className="text-base" />
              <span>
                {submitting
                  ? 'Saving...'
                  : approved
                    ? 'Update & Approve Brief'
                    : 'Submit Review & Approval'}
              </span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
