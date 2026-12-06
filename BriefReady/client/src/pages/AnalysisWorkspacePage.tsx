import { Link, useParams } from 'react-router-dom';
import { ClarityMeter } from '../components/common/ClarityMeter';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useProject } from '../hooks/useProject';
import { calculateClarityScore } from '../utils/clarityScore';

export function AnalysisWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error } = useProject(id);

  if (loading) return <LoadingState label="Loading AI analysis workspace..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Project not found"
        description={error || 'Unable to load this project.'}
        action={
          <Link to="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        }
      />
    );
  }

  const points = project.analysis?.points ?? [];
  const confirmed = points.filter((p) => p.label === 'Confirmed');
  const unclear = points.filter((p) => p.label === 'Unclear');
  const missing = points.filter((p) => p.label === 'Missing');
  const vagueWords = project.analysis?.vagueWords ?? [];
  const clarity = calculateClarityScore(project);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-text-main">
            {project.title}
          </h1>
          <p className="text-sm text-text-secondary">
            AI Analysis Workspace — Evidence-backed requirement breakdown
          </p>
        </div>
        <Link to={`/briefs/${project._id}/approval`}>
          <Button>
            <Icon name="send" className="text-base" />
            <span>Send for Client Review</span>
          </Button>
        </Link>
      </div>

      <ClarityMeter result={clarity} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary">Confirmed</span>
          <p className="font-headline text-2xl font-extrabold text-success tabular-nums">
            {confirmed.length}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary">Unclear</span>
          <p className="font-headline text-2xl font-extrabold text-warning tabular-nums">
            {unclear.length}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary">Missing</span>
          <p className="font-headline text-2xl font-extrabold text-danger tabular-nums">
            {missing.length}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary">Vague Words</span>
          <p className="font-headline text-2xl font-extrabold text-primary tabular-nums">
            {vagueWords.length}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <h2 className="font-headline text-lg font-bold">Original Client Request</h2>
          <p className="text-sm text-text-main whitespace-pre-wrap leading-relaxed bg-surface p-4 rounded-lg border border-outline-subtle">
            {project.originalText}
          </p>
        </Card>

        <Card className="space-y-3 bg-primary-container/30 border-outline">
          <div className="flex items-center gap-2">
            <Icon name="auto_awesome" className="text-primary text-lg" />
            <h2 className="font-headline text-lg font-bold">Vague Expressions</h2>
          </div>
          {vagueWords.length === 0 ? (
            <p className="text-sm text-text-secondary">
              No vague expressions detected in this request.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {vagueWords.map((vw, idx) => (
                <li
                  key={idx}
                  className="bg-surface-card p-3 rounded-lg border border-outline-subtle text-sm"
                >
                  <Badge variant="unclear">{vw.word}</Badge>
                  <p className="text-xs text-text-secondary mt-1.5 font-mono">
                    &ldquo;{vw.quote}&rdquo;
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

