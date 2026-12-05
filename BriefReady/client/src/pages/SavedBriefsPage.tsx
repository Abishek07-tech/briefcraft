import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon, LoadingState } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { deleteProject, getProjects } from '../services/api';
import { Project } from '../types/brief';

export function SavedBriefsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    setError(null);
    getProjects({ limit: 50 })
      .then((data) => setProjects(Array.isArray(data) ? data : []))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load briefs')
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p._id !== id));
      showToast(`Deleted "${title}".`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-2xl font-bold">
            Saved Briefs &amp; History
          </h1>
          <p className="text-sm text-text-secondary">
            All analyzed client requests stored in MongoDB.
          </p>
        </div>
        <Link to="/briefs/new">
          <Button>
            <Icon name="add" className="text-base" />
            <span>New Brief</span>
          </Button>
        </Link>
      </div>

      {loading ? (
        <LoadingState label="Loading saved briefs..." />
      ) : error ? (
        <EmptyState
          icon="cloud_off"
          title="Could not load saved briefs"
          description={error}
          action={
            <Button type="button" onClick={load}>
              <Icon name="refresh" className="text-base" />
              <span>Retry</span>
            </Button>
          }
        />
      ) : projects.length === 0 ? (
        <EmptyState
          icon="folder_open"
          title="No saved briefs"
          description="Create a new brief to see it listed here."
        />
      ) : (
        <Card className="p-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface border-b border-outline-subtle text-xs font-semibold text-text-secondary">
                <th className="px-5 py-3">Project</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle text-sm">
              {projects.map((p) => (
                <tr key={p._id} className="hover:bg-surface-subtle">
                  <td className="px-5 py-3.5 font-semibold text-text-main">
                    <Link to={`/briefs/${p._id}/analysis`} className="hover:text-primary">
                      {p.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={p.status === 'confirmed' ? 'confirmed' : 'info'}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-text-secondary">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(p._id, p.title)}
                      className="text-text-muted hover:text-danger p-1 cursor-pointer"
                      aria-label={`Delete ${p.title}`}
                    >
                      <Icon name="delete" className="text-lg" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

