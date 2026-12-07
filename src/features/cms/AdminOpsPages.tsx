import React, { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ApiRequestError } from '../../mocks/store';
import { AuditEvent, SiteSettings, User, UserRole } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { StatusBadge } from '../../components/ui/Badge';
import { Dialog } from '../../components/ui/Dialog';
import { FormField } from '../../components/ui/FormField';
import { Select, TextInput, Textarea } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminUsersPage: React.FC = () => {
  const { pushToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('editor');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const load = async () => {
    setUsers(await apiClient.admin.listUsers());
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <RequirePermission permission="users.manage">
      <SeoHead title="Users & Roles — CMS" description="Manage CMS users and permissions." noindex />
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Users & Roles</h1>
          <p className="text-sm text-slate-600">Invite collaborators, manage active state, and inspect MFA status.</p>
        </div>
        <Button onClick={() => setInviteOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Invite User
        </Button>
      </div>

      <Table
        rows={users}
        rowKey={(u) => u.id}
        columns={[
          {
            key: 'name',
            header: 'User',
            render: (u) => (
              <div>
                <p className="font-semibold text-slate-900">{u.name}</p>
                <p className="text-xs text-slate-500">{u.email}</p>
              </div>
            ),
          },
          {
            key: 'role',
            header: 'Role',
            render: (u) => (
              <Select
                aria-label={`Role for ${u.name}`}
                value={u.role}
                onChange={async (e) => {
                  await apiClient.admin.updateUserRole(u.id, e.target.value as UserRole);
                  await load();
                  pushToast({ title: 'Role updated', tone: 'success' });
                }}
                className="w-40"
              >
                <option value="administrator">Administrator</option>
                <option value="editor">Editor</option>
                <option value="store_manager">Store Manager</option>
              </Select>
            ),
          },
          {
            key: 'mfa',
            header: 'MFA',
            render: (u) => <StatusBadge label={u.mfa_enabled ? 'Enabled' : 'Not enrolled'} tone={u.mfa_enabled ? 'success' : 'warning'} />,
          },
          {
            key: 'status',
            header: 'Account Status',
            render: (u) => <StatusBadge label={u.status} tone={u.status === 'active' ? 'success' : u.status === 'invited' ? 'info' : 'neutral'} />,
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (u) => (
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await apiClient.admin.toggleUserStatus(u.id);
                  await load();
                }}
              >
                {u.status === 'active' ? 'Deactivate' : 'Activate'}
              </Button>
            ),
          },
        ]}
      />

      <Dialog open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite CMS User">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setInviteError(null);
            try {
              await apiClient.admin.inviteUser({ name, email, role });
              setInviteOpen(false);
              setName('');
              setEmail('');
              await load();
              pushToast({ title: 'Invitation recorded', tone: 'success' });
            } catch (err) {
              setInviteError(err instanceof ApiRequestError ? err.envelope.error.message : 'Invite failed.');
            }
          }}
          className="space-y-4"
        >
          {inviteError && <p className="text-xs font-medium text-red-700">{inviteError}</p>}
          <FormField label="Full Name" required>
            <TextInput required value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
          <FormField label="Email Address" required>
            <TextInput required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </FormField>
          <FormField label="Role">
            <Select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
              <option value="editor">Editor</option>
              <option value="store_manager">Store Manager</option>
              <option value="administrator">Administrator</option>
            </Select>
          </FormField>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit">Send Invite</Button>
          </div>
        </form>
      </Dialog>
    </RequirePermission>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { pushToast } = useToast();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiClient.admin.getSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  return (
    <RequirePermission permission="settings.manage">
      <SeoHead title="Settings — CMS" description="Manage global site settings." noindex />
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Site Settings</h1>
          <p className="text-sm text-slate-600">Site identity, contact metadata, theme token presets, and SEO defaults.</p>
        </div>
        <Button
          loading={saving}
          onClick={async () => {
            setSaving(true);
            setSettings(await apiClient.admin.saveSettings(settings));
            setSaving(false);
            pushToast({ title: 'Site settings saved', tone: 'success' });
          }}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Settings
        </Button>
      </div>

      <Card className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Site Name">
            <TextInput value={settings.site_name} onChange={(e) => setSettings({ ...settings, site_name: e.target.value })} />
          </FormField>
          <FormField label="Header Logo Wordmark">
            <TextInput value={settings.logo_text} onChange={(e) => setSettings({ ...settings, logo_text: e.target.value })} />
          </FormField>
          <FormField label="Contact Email">
            <TextInput value={settings.contact_email} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} />
          </FormField>
          <FormField label="Location Label">
            <TextInput value={settings.location_label} onChange={(e) => setSettings({ ...settings, location_label: e.target.value })} />
          </FormField>
          <FormField label="Theme Accent Preset">
            <Select value={settings.theme_accent} onChange={(e) => setSettings({ ...settings, theme_accent: e.target.value as SiteSettings['theme_accent'] })}>
              <option value="cobalt">Academic Cobalt</option>
              <option value="slate">Monochrome Slate</option>
              <option value="emerald">Forest Emerald</option>
            </Select>
          </FormField>
          <FormField label="Typography Preset">
            <Select value={settings.typography_preset} onChange={(e) => setSettings({ ...settings, typography_preset: e.target.value as SiteSettings['typography_preset'] })}>
              <option value="editorial_serif">Cormorant Garamond + Plus Jakarta Sans</option>
              <option value="modern_sans">Plus Jakarta Sans Architectural</option>
            </Select>
          </FormField>
        </div>
        <FormField label="Footer Note">
          <TextInput value={settings.footer_note} onChange={(e) => setSettings({ ...settings, footer_note: e.target.value })} />
        </FormField>
        <FormField label="Default SEO Title">
          <TextInput value={settings.seo_defaults.title} onChange={(e) => setSettings({ ...settings, seo_defaults: { ...settings.seo_defaults, title: e.target.value } })} />
        </FormField>
        <FormField label="Default SEO Description">
          <Textarea rows={2} value={settings.seo_defaults.description} onChange={(e) => setSettings({ ...settings, seo_defaults: { ...settings.seo_defaults, description: e.target.value } })} />
        </FormField>
      </Card>
    </RequirePermission>
  );
};

export const AdminAuditPage: React.FC = () => {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [actorFilter, setActorFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');

  useEffect(() => {
    apiClient.admin.listAuditEvents().then(setEvents);
  }, []);

  const filtered = events.filter((ev) => {
    const matchesActor = !actorFilter || `${ev.actor_name} ${ev.action}`.toLowerCase().includes(actorFilter.toLowerCase());
    const matchesEntity = entityFilter === 'all' || ev.entity_type === entityFilter;
    return matchesActor && matchesEntity;
  });

  return (
    <RequirePermission permission="audit.read">
      <SeoHead title="Audit Log — CMS" description="Immutable administrative audit trail." noindex />
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Audit Log</h1>
      <p className="text-sm text-slate-600 mb-6">
        Read-only immutable record of sensitive administrative actions. Audit entries cannot be edited or deleted.
      </p>

      <div className="flex flex-wrap gap-3 mb-6">
        <TextInput
          placeholder="Filter by actor or action..."
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
          className="max-w-xs"
          aria-label="Filter audit events"
        />
        <Select
          aria-label="Filter by entity type"
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="w-44"
        >
          <option value="all">All entities</option>
          <option value="page">Page</option>
          <option value="project">Project</option>
          <option value="service">Service</option>
          <option value="product">Product</option>
          <option value="order">Order</option>
          <option value="media">Media</option>
          <option value="user">User</option>
          <option value="settings">Settings</option>
        </Select>
      </div>

      <Table
        rows={filtered}
        rowKey={(ev) => ev.id}
        columns={[
          { key: 'time', header: 'Timestamp', render: (ev) => <span className="font-mono text-xs">{new Date(ev.created_at).toLocaleString('en-GB')}</span> },
          { key: 'actor', header: 'Actor', render: (ev) => <span>{ev.actor_name}</span> },
          { key: 'action', header: 'Action', render: (ev) => <code className="font-mono text-xs text-blue-800">{ev.action}</code> },
          { key: 'entity', header: 'Entity', render: (ev) => <span className="text-xs capitalize">{ev.entity_type}</span> },
          { key: 'summary', header: 'Summary', render: (ev) => ev.summary },
        ]}
      />
    </RequirePermission>
  );
};
