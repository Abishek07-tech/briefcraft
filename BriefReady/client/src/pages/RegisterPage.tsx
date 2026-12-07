import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Icon } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Freelancer');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      showToast('Please fill all fields (password min 6 chars).', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password, role);
      showToast('Account created! Welcome to BriefCraft AI.', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <Card className="w-full max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-headline font-bold text-xl text-text-main">
            <span className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center text-sm font-extrabold">
              BC
            </span>
            BriefCraft AI
          </Link>
          <h1 className="font-headline text-2xl font-bold pt-2">Create your account</h1>
          <p className="text-sm text-text-secondary">
            Start turning vague client requests into verified briefs.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Full name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Work email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@studio.dev"
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Role</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            >
              <option value="Freelancer">Freelancer</option>
              <option value="Agency Lead">Agency Lead</option>
              <option value="Product Designer">Product Designer</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          <Button type="submit" className="w-full" disabled={submitting}>
            <Icon name="person_add" className="text-base" />
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          </Button>
        </form>

        <p className="text-center text-sm text-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}

