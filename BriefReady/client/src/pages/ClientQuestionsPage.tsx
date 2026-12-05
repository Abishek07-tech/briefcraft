import { useParams } from 'react-router-dom';
import { Badge, Card, EmptyState, LoadingState } from '../components/common/UI';
import { useProject } from '../hooks/useProject';

export function ClientQuestionsPage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error } = useProject(id);

  if (loading) return <LoadingState label="Loading prioritized questions..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load questions"
        description={error || 'Project not found.'}
      />
    );
  }

  const questions = project.analysis?.questions ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">Client Questions</h1>
        <p className="text-sm text-text-secondary">
          Prioritized by wrong-guess cost so you ask the most critical questions first.
        </p>
      </div>

      {questions.length === 0 ? (
        <EmptyState
          icon="help"
          title="No clarification questions"
          description="All requirements in this brief are clear."
        />
      ) : (
        <div className="space-y-3">
          {questions.map((q, idx) => (
            <Card key={idx} className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-sm text-text-main">{q.text}</h3>
                <Badge
                  variant={
                    q.wrongGuessCost === 'High'
                      ? 'missing'
                      : q.wrongGuessCost === 'Medium'
                        ? 'unclear'
                        : 'info'
                  }
                >
                  {q.wrongGuessCost} Priority
                </Badge>
              </div>
              <p className="text-xs text-text-secondary">{q.reason}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

