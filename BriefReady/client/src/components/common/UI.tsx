import { ButtonHTMLAttributes, ReactNode } from 'react';

export function Icon({
  name,
  className = '',
}: {
  name: string;
  className?: string;
}) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

export type BadgeVariant = 'confirmed' | 'unclear' | 'missing' | 'info' | 'neutral';

export function Badge({
  variant = 'neutral',
  icon,
  children,
}: {
  variant?: BadgeVariant;
  icon?: string;
  children: ReactNode;
}) {
  const styles: Record<BadgeVariant, string> = {
    confirmed: 'bg-success-container text-on-success-container',
    unclear: 'bg-warning-container text-on-warning-container',
    missing: 'bg-danger-container text-on-danger-container',
    info: 'bg-info-container text-on-info-container',
    neutral: 'bg-surface text-text-secondary border border-outline-subtle',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${styles[variant]}`}
    >
      {icon && <Icon name={icon} className="text-sm" />}
      <span>{children}</span>
    </span>
  );
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'destructive';
}) {
  const styles = {
    primary:
      'bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary',
    secondary:
      'bg-surface-card text-text-main border border-outline-subtle hover:bg-surface-subtle focus-visible:ring-primary',
    destructive:
      'bg-danger text-white hover:opacity-90 focus-visible:ring-danger',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`bg-surface-card border border-outline-subtle rounded-xl p-6 shadow-[0_1px_3px_rgba(17,22,45,0.04)] ${className}`}
    >
      {children}
    </div>
  );
}

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <Card className="flex items-center justify-center py-12 gap-3 text-text-secondary">
      <Icon name="progress_activity" className="animate-spin text-primary text-xl" />
      <span className="text-sm font-medium">{label}</span>
    </Card>
  );
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center text-center py-12 px-6 gap-3">
      <div className="w-11 h-11 rounded-full bg-primary-container text-primary flex items-center justify-center">
        <Icon name={icon} className="text-2xl" />
      </div>
      <h3 className="font-headline text-lg font-bold text-text-main">{title}</h3>
      <p className="text-sm text-text-secondary max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
}

