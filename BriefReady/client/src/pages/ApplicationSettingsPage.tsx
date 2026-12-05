import { useState } from 'react';
import { Button, Card, Icon } from '../components/common/UI';
import { useToast } from '../context/ToastContext';

export function ApplicationSettingsPage() {
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [defaultExpiryDays, setDefaultExpiryDays] = useState('7');
  const { showToast } = useToast();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">Application Settings</h1>
        <p className="text-sm text-text-secondary">
          Configure AI analysis defaults and client share link behavior.
        </p>
      </div>

      <Card className="space-y-5">
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-text-main">
              Auto-run Gemini analysis on new briefs
            </p>
            <p className="text-xs text-text-secondary">
              Automatically extract requirements and vague words upon creation.
            </p>
          </div>
          <input
            type="checkbox"
            checked={autoAnalyze}
            onChange={(e) => setAutoAnalyze(e.target.checked)}
            className="w-4 h-4 accent-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-text-main">
            Default share link expiration (days)
          </span>
          <input
            type="number"
            min={1}
            max={30}
            value={defaultExpiryDays}
            onChange={(e) => setDefaultExpiryDays(e.target.value)}
            className="w-32 rounded-lg border border-outline-subtle bg-surface-card px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </label>

        <Button
          type="button"
          onClick={() => showToast('Settings saved.', 'success')}
        >
          <Icon name="save" className="text-base" />
          <span>Save Settings</span>
        </Button>
      </Card>
    </div>
  );
}

