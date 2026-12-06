import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Icon } from '../components/common/UI';
import { getProjects } from '../services/api';
import { Project } from '../types/brief';
import { calculateClarityScore } from '../utils/clarityScore';

export function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'analyzed' | 'shared' | 'confirmed'>('all');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProjects({ limit: 50 });
      setProjects(Array.isArray(data) ? data : []);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const filtered = projects.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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

      {!loading && projects.length > 0 && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative max-w-sm w-full">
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
            <div className="flex flex-wrap gap-2">
              {(['all', 'analyzed', 'shared', 'confirmed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                    statusFilter === tab
                      ? 'bg-primary text-white'
                      : 'bg-surface-card border border-outline-subtle text-text-secondary hover:bg-surface-subtle'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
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
                      <span>
                        {project.analysis?.points?.length ?? 0} reqs ·{' '}
                        <strong className="text-text-main">
                          {calculateClarityScore(project).score}% clarity
                        </strong>
                      </span>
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
      )}
    </div>
  );
}
