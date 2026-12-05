import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Card, EmptyState, LoadingState } from '../components/common/UI';
import { useProject } from '../hooks/useProject';
import { RequirementLabel } from '../types/brief';

export function RequirementsReviewPage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error } = useProject(id);
  const [filter, setFilter] = useState<'ALL' | RequirementLabel>('ALL');

  if (loading) return <LoadingState label="Loading requirements..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load requirements"
        description={error || 'Project not found.'}
      />
    );
  }

  const points = project.analysis?.points ?? [];
  const filtered =
    filter === 'ALL' ? points : points.filter((p) => p.label === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold">
            Requirements &amp; Evidence Review
          </h1>
          <p className="text-sm text-text-secondary">
            Every requirement is linked to its verbatim client quote.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(['ALL', 'Confirmed', 'Unclear', 'Missing'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filter === tab
                  ? 'bg-primary text-white'
                  : 'bg-surface-card border border-outline-subtle text-text-secondary hover:bg-surface-subtle'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="verified"
          title="No requirements in this category"
          description="Try selecting another filter tab."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((pt) => (
            <Card key={pt.pointId} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-headline font-bold text-base text-text-main">
                  {pt.topic}
                </h3>
                <Badge
                  variant={
                    pt.label === 'Confirmed'
                      ? 'confirmed'
                      : pt.label === 'Unclear'
                        ? 'unclear'
                        : 'missing'
                  }
                >
                  {pt.label}
                </Badge>
              </div>
              <p className="text-sm text-text-secondary">{pt.note}</p>
              {pt.quote && (
                <blockquote className="text-xs font-mono bg-surface p-3 rounded-lg border border-outline-subtle text-text-main">
                  &ldquo;{pt.quote}&rdquo;
                </blockquote>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

