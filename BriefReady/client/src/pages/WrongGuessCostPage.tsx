import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { useProject } from '../hooks/useProject';
import { generateProjectRisks, updateRiskStatus } from '../services/api';

export function WrongGuessCostPage() {
  const { id } = useParams<{ id: string }>();
  const { project, setProject, loading, error } = useProject(id);
  const [generating, setGenerating] = useState(false);
  const { showToast } = useToast();

  if (loading) return <LoadingState label="Loading Wrong-Guess Cost analysis..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load risk analysis"
        description={error || 'Project not found.'}
      />
    );
  }

  const risks = project.risks ?? [];

  const handleGenerate = async () => {
    if (!id) return;
    setGenerating(true);
    try {
      const updatedRisks = await generateProjectRisks(id);
      setProject({ ...project, risks: updatedRisks });
      showToast('Wrong-Guess Cost analysis generated!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to generate risks', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (riskId: string, current: 'Open' | 'Resolved') => {
    if (!id) return;
    const next = current === 'Open' ? 'Resolved' : 'Open';
    try {
      const updatedRisks = await updateRiskStatus(id, riskId, next);
      setProject({ ...project, risks: updatedRisks });
      showToast(`Risk marked as ${next}.`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update risk', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold">
            Wrong-Guess Cost Analysis
          </h1>
          <p className="text-sm text-text-secondary">
            Understand the rework, delay, and scope consequences of guessing unclear requirements.
          </p>
        </div>
        <Button onClick={handleGenerate} disabled={generating}>
          <Icon
            name={generating ? 'progress_activity' : 'auto_awesome'}
            className={`text-base ${generating ? 'animate-spin' : ''}`}
          />
          <span>
            {generating
              ? 'Analyzing Risks...'
              : risks.length > 0
                ? 'Regenerate AI Risk Analysis'
                : 'Generate AI Risk Analysis'}
          </span>
        </Button>
      </div>

      {risks.length === 0 ? (
        <EmptyState
          icon="warning"
          title="No Wrong-Guess Cost analysis yet"
          description="Click Generate AI Risk Analysis to evaluate assumptions, consequences, and recommended client questions."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {risks.map((risk) => (
            <Card
              key={risk.riskId}
              className={`space-y-3 ${
                risk.resolutionStatus === 'Resolved' ? 'opacity-75' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={
                    risk.impactLevel === 'Critical' || risk.impactLevel === 'High'
                      ? 'missing'
                      : risk.impactLevel === 'Medium'
                        ? 'unclear'
                        : 'info'
                  }
                  icon="warning"
                >
                  {risk.impactLevel} Impact
                </Badge>
                <Badge
                  variant={risk.resolutionStatus === 'Resolved' ? 'confirmed' : 'neutral'}
                >
                  {risk.resolutionStatus}
                </Badge>
              </div>

              <h3 className="font-headline font-bold text-base text-text-main">
                {risk.requirementTitle}
              </h3>

              <div className="space-y-2 text-xs">
                <p>
                  <span className="font-semibold text-text-main">Assumption: </span>
                  <span className="text-text-secondary">{risk.assumption}</span>
                </p>
                <p>
                  <span className="font-semibold text-text-main">Consequence: </span>
                  <span className="text-text-secondary">{risk.consequence}</span>
                </p>
                <p>
                  <span className="font-semibold text-text-main">Recommended Question: </span>
                  <span className="text-primary font-medium">{risk.recommendedQuestion}</span>
                </p>
                <p className="font-mono bg-surface p-2.5 rounded border border-outline-subtle text-text-secondary">
                  Evidence: &ldquo;{risk.evidence}&rdquo;
                </p>
              </div>

              <div className="pt-2 border-t border-outline-subtle flex justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void handleToggle(risk.riskId, risk.resolutionStatus)}
                >
                  <Icon
                    name={risk.resolutionStatus === 'Open' ? 'check_circle' : 'replay'}
                    className="text-sm"
                  />
                  <span>
                    {risk.resolutionStatus === 'Open' ? 'Mark Resolved' : 'Reopen Risk'}
                  </span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
