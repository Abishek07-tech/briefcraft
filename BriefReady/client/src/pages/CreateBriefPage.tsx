import { FormEvent, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Icon } from '../components/common/UI';
import { useToast } from '../context/ToastContext';
import { createProject } from '../services/api';

const SAMPLE_REQUESTS = [
  {
    title: 'Boutique Bakery E-Commerce',
    text: 'I need a modern, fast e-commerce website for my boutique bakery where customers can browse cakes, customize orders, and pay online. Need it launched ASAP.',
  },
  {
    title: 'Restaurant Online Ordering',
    text: 'I need an attractive website for my restaurant where customers can view our daily menu, order food online, and book tables.',
  },
  {
    title: 'SaaS Analytics Dashboard',
    text: 'Build a user-friendly analytics dashboard with team login, role permissions, and weekly PDF reports. It should be scalable and secure.',
  },
  {
    title: 'Fitness Studio Booking App',
    text: 'We want a mobile-friendly booking site for our yoga and fitness classes with membership plans, trainer profiles, and automated reminders.',
  },
  {
    title: 'Real Estate Property Portal',
    text: 'Create a professional property listing website with map search, saved favorites, and agent contact forms. Needs to load super fast.',
  },
];

export function CreateBriefPage() {
  const [title, setTitle] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [description, setDescription] = useState('');
  const [sampleIndex, setSampleIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!title.trim() || !originalText.trim()) {
      const msg = 'Project title and client request are required.';
      setErrorMsg(msg);
      showToast(msg, 'error');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const project = await createProject({
        title: title.trim(),
        originalText: originalText.trim(),
        description: description.trim(),
        runAnalysis: true,
      });
      showToast('AI analysis complete!', 'success');
      navigate(`/briefs/${project._id}/analysis`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to analyze request';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold text-text-main">
          Create New Brief
        </h1>
        <p className="text-sm text-text-secondary">
          Paste the raw client email, Slack message, or notes. Gemini AI will
          extract confirmed, unclear, and missing requirements with exact quotes.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">
              Project title
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Boutique Bakery E-Commerce"
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-main">
                Original client request
              </span>
              <button
                type="button"
                onClick={() => {
                  const sample = SAMPLE_REQUESTS[sampleIndex % SAMPLE_REQUESTS.length];
                  setTitle(sample.title);
                  setOriginalText(sample.text);
                  setSampleIndex((prev) => prev + 1);
                }}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Load sample request
              </button>
            </div>
            <textarea
              required
              rows={7}
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              placeholder="Paste the exact client message here..."
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">
              Internal notes (optional)
            </span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Client context or budget range"
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-danger-container text-on-danger-container text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="submit" disabled={submitting}>
              <Icon
                name={submitting ? 'progress_activity' : 'auto_awesome'}
                className={`text-base ${submitting ? 'animate-spin' : ''}`}
              />
              <span>{submitting ? 'Analyzing Request...' : 'Analyze Request'}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

