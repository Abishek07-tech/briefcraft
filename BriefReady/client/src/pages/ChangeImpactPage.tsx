import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useProject } from '../hooks/useProject';

interface ChangeItem {
  id: string;
  title: string;
  impact: 'High' | 'Medium' | 'Low';
}

export function ChangeImpactPage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error } = useProject(id);
  const [changes, setChanges] = useState<ChangeItem[]>([]);
  const [title, setTitle] = useState('');
  const [impact, setImpact] = useState<ChangeItem['impact']>('Medium');

  if (loading) return <LoadingState label="Loading change tracker..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load change tracker"
        description={error || 'Project not found.'}
      />
    );
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setChanges((prev) => [
      ...prev,
      { id: String(Date.now()), title: title.trim(), impact },
    ]);
    setTitle('');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">Change Impact Tracker</h1>
        <p className="text-sm text-text-secondary">
          Log scope changes requested after brief approval and assess their impact.
        </p>
      </div>

      <Card className="space-y-4">
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Describe scope change..."
            className="flex-1 rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <select
            value={impact}
            onChange={(e) => setImpact(e.target.value as ChangeItem['impact'])}
            className="rounded-lg border border-outline-subtle bg-surface-card px-3 py-2 text-sm"
          >
            <option value="High">High Impact</option>
            <option value="Medium">Medium Impact</option>
            <option value="Low">Low Impact</option>
          </select>
          <Button type="submit">
            <Icon name="add" className="text-base" />
            <span>Log Change</span>
          </Button>
        </form>

        {changes.length === 0 ? (
          <p className="text-sm text-text-secondary py-4 text-center">
            No post-approval scope changes logged.
          </p>
        ) : (
          <ul className="divide-y divide-outline-subtle">
            {changes.map((c) => (
              <li key={c.id} className="py-3 flex items-center justify-between">
                <span className="text-sm font-medium text-text-main">{c.title}</span>
                <Badge
                  variant={
                    c.impact === 'High'
                      ? 'missing'
                      : c.impact === 'Medium'
                        ? 'unclear'
                        : 'info'
                  }
                >
                  {c.impact} Impact
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

