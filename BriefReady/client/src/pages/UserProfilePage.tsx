import { FormEvent, useState } from 'react';
import { Button, Card, Icon } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function UserProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || '');
  const [company, setCompany] = useState(user?.company || '');
  const { showToast } = useToast();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({ name: name.trim(), role: role.trim(), company: company.trim() });
    showToast('Profile updated.', 'success');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold">User Profile</h1>
        <p className="text-sm text-text-secondary">
          Manage your freelancer profile details.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Full name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Role</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            >
              <option value="Freelancer">Freelancer</option>
              <option value="Agency Lead">Agency Lead</option>
              <option value="Product Designer">Product Designer</option>
              <option value="Full-Stack Developer">Full-Stack Developer</option>
              <option value="Frontend Developer">Frontend Developer</option>
              <option value="Backend Developer">Backend Developer</option>
              <option value="UI/UX Designer">UI/UX Designer</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Consultant">Consultant</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-main">Studio / Company</span>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-lg border border-outline-subtle bg-surface-card px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </label>
          <Button type="submit">
            <Icon name="save" className="text-base" />
            <span>Save Profile</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}

