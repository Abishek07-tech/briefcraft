import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useProject } from '../hooks/useProject';

interface UpdateEntry {
  id: string;
  note: string;
  createdAt: string;
}

export function ProjectUpdatesPage() {
  const { id } = useParams<{ id: string }>();
  const { project, loading, error } = useProject(id);
  const [updates, setUpdates] = useState<UpdateEntry[]>([]);
  const [note, setNote] = useState('');

  if (loading) return <LoadingState label="Loading project updates..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load updates"
        description={error || 'Project not found.'}
      />
    );
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    setUpdates((prev) => [
      { id: String(Date.now()), note: note.trim(), createdAt: new Date().toLocaleString() },
      ...prev,
    ]);
    setNote('');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">Project Updates</h1>
        <p className="text-sm text-text-secondary">
          Milestone progress log for {project.title}.
        </p>
      </div>

      <Card className="space-y-4">
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Post a milestone update..."
            className="flex-1 rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <Button type="submit">
            <Icon name="send" className="text-base" />
            <span>Post</span>
          </Button>
        </form>

        {updates.length === 0 ? (
          <p className="text-sm text-text-secondary py-4 text-center">
            No updates posted yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {updates.map((u) => (
              <li key={u.id} className="p-3 rounded-lg bg-surface border border-outline-subtle">
                <p className="text-sm text-text-main">{u.note}</p>
                <span className="text-xs font-mono text-text-muted">{u.createdAt}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

