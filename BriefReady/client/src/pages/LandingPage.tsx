import { Link } from 'react-router-dom';
import { Badge, Icon } from '../components/common/UI';
import DataRain from '@/components/ui/data-rain';

export function LandingPage() {
  return (
    <div className="relative min-h-screen bg-surface text-text-main flex flex-col">
      <DataRain
        fullscreen
        flowSpeed={0.35}
        palette={{ calm: '#1D63FF', mid: '#3B82F6', hot: '#0E3B9E' }}
      />
      <header className="relative z-10 bg-surface-card/90 backdrop-blur-xs border-b border-outline-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-headline font-extrabold text-sm">
              BC
            </div>
            <span className="font-headline font-bold text-lg">BriefCraft AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg text-sm font-semibold text-text-secondary hover:text-text-main"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-20 flex items-center justify-center">
        <section className="text-center max-w-3xl mx-auto space-y-6">
          <Badge variant="info" icon="auto_awesome">
            Precision Agreement System
          </Badge>
          <h1 className="font-headline text-4xl sm:text-5xl font-extrabold tracking-tight text-text-main">
            Turn vague client requests into verified project agreements.
          </h1>
          <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
            BriefCraft AI analyzes raw client messages, locks every requirement to
            exact source quotes, flags wrong-guess risks, and generates a
            shareable client confirmation link before you write a single line of code.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-white font-semibold hover:bg-primary-hover transition-colors"
            >
              <Icon name="rocket_launch" className="text-lg" />
              <span>Analyze Your First Request</span>
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-surface-card border border-outline-subtle text-text-main font-semibold hover:bg-surface-subtle transition-colors"
            >
              <span>Open Workspace</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
