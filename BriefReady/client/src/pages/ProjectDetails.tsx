import { useParams } from 'react-router-dom';

export function ProjectDetails() {
  const { id } = useParams<{ id: string }>();

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold text-slate-900">Project Details</h1>
      <p className="text-slate-600">
        Placeholder page for project <span className="font-mono">{id}</span>.
      </p>
    </section>
  );
}

