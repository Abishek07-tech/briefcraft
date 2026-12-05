import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Icon } from '../components/common/UI';
import DataRain from '@/components/ui/data-rain';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast('Please enter your email and password.', 'error');
      return;
    }
    login(email.trim());
    showToast('Signed in successfully.', 'success');
    navigate('/dashboard');
  };

  return (
    <div className="relative min-h-screen bg-surface flex items-center justify-center p-4">
      <DataRain
        fullscreen
        flowSpeed={0.35}
        palette={{ calm: '#1D63FF', mid: '#3B82F6', hot: '#0E3B9E' }}
      />
      <Card className="relative z-10 w-full max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-headline font-bold text-xl text-text-main">
            <span className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center text-sm font-extrabold">
              BC
            </span>
            BriefCraft AI
          </Link>
          <h1 className="font-headline text-2xl font-bold pt-2">Welcome back</h1>
          <p className="text-sm text-text-secondary">
            Sign in to manage your client briefs and agreements.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Email</span>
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
            <span className="text-xs font-semibold text-text-main">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          <Button type="submit" className="w-full">
            <Icon name="login" className="text-base" />
            <span>Sign In</span>
          </Button>
        </form>

        <p className="text-center text-sm text-text-secondary">
          New to BriefCraft AI?{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}

