import { useParams } from 'react-router-dom';

export function ClientReview() {
  const { token } = useParams<{ token: string }>();

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold text-slate-900">Client Review</h1>
      <p className="text-slate-600">
        Placeholder page for client confirmation link{' '}
        <span className="font-mono">{token}</span>.
      </p>
    </section>
  );
}

