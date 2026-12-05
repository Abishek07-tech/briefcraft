import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { useProject } from '../hooks/useProject';
import { updateProjectBrief } from '../services/api';

export function DeliverablesChecklistPage() {
  const { id } = useParams<{ id: string }>();
  const { project, setProject, loading, error } = useProject(id);
  const [items, setItems] = useState<string[]>([]);
  const [newItem, setNewItem] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (project) {
      setItems(project.brief?.checklist ?? []);
    }
  }, [project]);

  if (loading) return <LoadingState label="Loading deliverables..." />;
  if (error || !project) {
    return (
      <EmptyState
        icon="error"
        title="Unable to load deliverables"
        description={error || 'Project not found.'}
      />
    );
  }

  const saveList = async (next: string[]) => {
    if (!id) return;
    setSaving(true);
    try {
      const updated = await updateProjectBrief(id, { checklist: next });
      setProject(updated);
      setItems(next);
      showToast('Deliverables updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    const next = [...items, newItem.trim()];
    setNewItem('');
    void saveList(next);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">Deliverables Checklist</h1>
        <p className="text-sm text-text-secondary">
          Concrete deliverables agreed upon for this project.
        </p>
      </div>

      <Card className="space-y-4">
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add a deliverable (e.g. Responsive Checkout Page)..."
            className="flex-1 rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
          />
          <Button type="submit" disabled={saving}>
            <Icon name="add" className="text-base" />
            <span>Add</span>
          </Button>
        </form>

        {items.length === 0 ? (
          <p className="text-sm text-text-secondary py-4 text-center">
            No deliverables added yet.
          </p>
        ) : (
          <ul className="divide-y divide-outline-subtle">
            {items.map((item, idx) => (
              <li key={idx} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm text-text-main">
                  <Icon name="check_circle" className="text-success text-lg" />
                  <span>{item}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void saveList(items.filter((_, i) => i !== idx))}
                  className="text-text-muted hover:text-danger p-1 cursor-pointer"
                  aria-label="Remove deliverable"
                >
                  <Icon name="delete" className="text-base" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

