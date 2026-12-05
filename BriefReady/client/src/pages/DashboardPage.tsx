import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon } from '../components/common/UI';
import { getProjects } from '../services/api';
import { Project } from '../types/brief';

export function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProjects({ limit: 50 });
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your briefs. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const filtered = projects.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  const analyzedCount = projects.filter((p) => p.status !== 'draft').length;
  const sharedCount = projects.filter((p) => p.status === 'shared').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-text-main">
            Dashboard
          </h1>
          <p className="text-sm text-text-secondary">
            Overview of your client requests, AI analyses, and active reviews.
          </p>
        </div>
        <Link to="/briefs/new">
          <Button>
            <Icon name="add" className="text-base" />
            <span>Create New Brief</span>
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary">Total Briefs</span>
          <p className="font-headline text-3xl font-extrabold tabular-nums">
            {projects.length}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary">AI Analyzed</span>
          <p className="font-headline text-3xl font-extrabold text-primary tabular-nums">
            {analyzedCount}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary">Awaiting Client</span>
          <p className="font-headline text-3xl font-extrabold text-warning tabular-nums">
            {sharedCount}
          </p>
        </Card>
      </div>

      {error ? (
        <EmptyState
          icon="cloud_off"
          title="Could not load your briefs"
          description={error}
          action={
            <Button type="button" onClick={() => void loadProjects()}>
              <Icon name="refresh" className="text-base" />
              <span>Retry</span>
            </Button>
          }
        />
      ) : !loading && projects.length > 0 ? (
        <>
          <div className="relative max-w-sm">
            <Icon
              name="search"
              className="text-text-muted text-lg absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search briefs..."
              className="w-full rounded-lg border border-outline-subtle bg-surface-card pl-10 pr-3.5 py-2 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </div>

          {filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((project) => (
                <Link key={project._id} to={`/briefs/${project._id}/analysis`}>
                  <Card className="hover:border-primary transition-colors h-full flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-headline text-lg font-bold text-text-main">
                          {project.title}
                        </h3>
                        <p className="text-xs text-text-secondary line-clamp-2 mt-1">
                          {project.originalText}
                        </p>
                      </div>
                      <Badge
                        variant={
                          project.status === 'confirmed'
                            ? 'confirmed'
                            : project.status === 'shared'
                              ? 'info'
                              : 'neutral'
                        }
                      >
                        {project.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-text-muted pt-3 border-t border-outline-subtle">
                      <span>{project.analysis?.points?.length ?? 0} requirements</span>
                      <span className="font-mono">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
