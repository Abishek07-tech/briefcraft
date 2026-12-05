import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { useProject } from '../hooks/useProject';
import { updateProjectBrief } from '../services/api';

export function EditableBriefPage() {
  const { id } = useParams<{ id: string }>();
  const { project, setProject, loading, error } = useProject(id);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (project) {
      setContent(project.brief?.content ?? '');
    }
  }, [project]);

  if (loading) return <LoadingState label="Loading brief editor..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load brief"
        description={error || 'Project not found.'}
      />
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    try {
      const updated = await updateProjectBrief(id, { content });
      setProject(updated);
      showToast('Project brief saved.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">Editable Project Brief</h1>
        <p className="text-sm text-text-secondary">
          Refine the scope summary before sharing with your client.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <textarea
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write or refine the project brief..."
            className="w-full rounded-lg border border-outline-subtle bg-surface-card p-4 text-sm leading-relaxed focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-muted font-mono">
              {project.brief?.updatedAt
                ? `Last saved: ${new Date(project.brief.updatedAt).toLocaleString()}`
                : 'Not saved yet'}
            </span>
            <Button type="submit" disabled={saving}>
              <Icon name="save" className="text-base" />
              <span>{saving ? 'Saving...' : 'Save Brief'}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

