import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useProject } from '../hooks/useProject';

interface DependencyItem {
  id: string;
  name: string;
  owner: 'Client' | 'Freelancer' | 'To be confirmed';
}

export function DependenciesPage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error } = useProject(id);
  const [deps, setDeps] = useState<DependencyItem[]>([
    { id: '1', name: 'Brand logo & color palette', owner: 'Client' },
    { id: '2', name: 'Staging server setup', owner: 'Freelancer' },
  ]);
  const [name, setName] = useState('');
  const [owner, setOwner] = useState<DependencyItem['owner']>('Client');

  if (loading) return <LoadingState label="Loading dependencies..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load dependencies"
        description={error || 'Project not found.'}
      />
    );
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setDeps((prev) => [
      ...prev,
      { id: String(Date.now()), name: name.trim(), owner },
    ]);
    setName('');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">
          Dependency &amp; Ownership Tracker
        </h1>
        <p className="text-sm text-text-secondary">
          Track who owns required assets, credentials, and third-party approvals.
        </p>
      </div>

      <Card className="space-y-4">
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dependency (e.g. Stripe API keys)..."
            className="flex-1 rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <select
            value={owner}
            onChange={(e) => setOwner(e.target.value as DependencyItem['owner'])}
            className="rounded-lg border border-outline-subtle bg-surface-card px-3 py-2 text-sm"
          >
            <option value="Client">Client</option>
            <option value="Freelancer">Freelancer</option>
            <option value="To be confirmed">To be confirmed</option>
          </select>
          <Button type="submit">
            <Icon name="add" className="text-base" />
            <span>Add</span>
          </Button>
        </form>

        <ul className="divide-y divide-outline-subtle">
          {deps.map((d) => (
            <li key={d.id} className="py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-text-main">{d.name}</span>
              <Badge
                variant={
                  d.owner === 'Client'
                    ? 'info'
                    : d.owner === 'Freelancer'
                      ? 'confirmed'
                      : 'unclear'
                }
              >
                {d.owner}
              </Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

