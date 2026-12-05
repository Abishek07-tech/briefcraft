import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card, EmptyState, LoadingState } from '../components/common/UI';
import { getProjects } from '../services/api';
import { Project } from '../types/brief';

export function ClientReviewsListPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProjects({ limit: 50 })
      .then((all) => setProjects(all.filter((p) => p.status === 'shared' || p.status === 'confirmed')))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">Client Reviews</h1>
        <p className="text-sm text-text-secondary">
          Track briefs shared with clients for confirmation.
        </p>
      </div>

      {loading ? (
        <LoadingState label="Loading client reviews..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon="fact_check"
          title="No shared reviews yet"
          description="Open any brief's Approval Gate to generate a client review link."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <Link key={p._id} to={`/briefs/${p._id}/approval`}>
              <Card className="hover:border-primary transition-colors flex items-center justify-between">
                <div>
                  <h3 className="font-headline font-bold text-base text-text-main">
                    {p.title}
                  </h3>
                  <p className="text-xs text-text-secondary mt-1">
                    {p.analysis?.questions?.length ?? 0} clarification questions
                  </p>
                </div>
                <Badge variant={p.status === 'confirmed' ? 'confirmed' : 'info'}>
                  {p.status}
                </Badge>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

