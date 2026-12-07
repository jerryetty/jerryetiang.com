import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ContentCategory, PublicationStatus, Service } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Button, IconButton } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { publicationStatusBadge } from '../../components/ui/Badge';
import { Dialog, ConfirmationDialog } from '../../components/ui/Dialog';
import { FormField } from '../../components/ui/FormField';
import { Checkbox, Select, TextInput, Textarea } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminServicesPage: React.FC = () => {
  const { pushToast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const load = async () => {
    const res = await apiClient.admin.listServices();
    setServices(res.services);
    setCategories(res.categories);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await apiClient.admin.saveService(editing);
    setEditing(null);
    await load();
    pushToast({ title: 'Service saved', tone: 'success' });
  };

  return (
    <RequirePermission permission="services.manage">
      <SeoHead title="Services Management — CMS" description="Manage advisory services." noindex />

      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Services</h1>
          <p className="text-sm text-slate-600">Manage service scopes, deliverables, pricing display, and enquiry CTAs.</p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              title: '',
              slug: '',
              summary: '',
              description: [''],
              deliverables: [''],
              category_id: categories[0]?.id,
              engagement_info: '',
              show_price: false,
              detail_enabled: true,
              cta_label: 'Enquire',
              status: 'draft',
            })
          }
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Service
        </Button>
      </div>

      <Table
        rows={services}
        rowKey={(s) => s.id}
        columns={[
          { key: 'title', header: 'Service', render: (s) => <span className="font-semibold text-slate-900">{s.title}</span> },
          { key: 'cat', header: 'Category', render: (s) => s.category_name },
          { key: 'status', header: 'Status', render: (s) => publicationStatusBadge(s.status) },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (s) => (
              <div className="inline-flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(s)}>
                  Edit
                </Button>
                <IconButton label={`Delete ${s.title}`} variant="danger" onClick={() => setDeleteTarget(s)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </div>
            ),
          },
        ]}
      />

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit Service' : 'New Service'} maxWidthClass="max-w-2xl">
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Title" required>
                <TextInput required value={editing.title ?? ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </FormField>
              <FormField label="Category">
                <Select value={editing.category_id ?? categories[0]?.id} onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Status">
                <Select value={editing.status ?? 'draft'} onChange={(e) => setEditing({ ...editing, status: e.target.value as PublicationStatus })}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </Select>
              </FormField>
              <FormField label="CTA Button Label">
                <TextInput value={editing.cta_label ?? ''} onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })} />
              </FormField>
            </div>
            <FormField label="Summary">
              <Textarea rows={2} value={editing.summary ?? ''} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
            </FormField>
            <FormField label="Deliverables (one per line)">
              <Textarea
                rows={3}
                value={(editing.deliverables ?? []).join('\n')}
                onChange={(e) => setEditing({ ...editing, deliverables: e.target.value.split('\n').filter(Boolean) })}
              />
            </FormField>
            <FormField label="Engagement Format">
              <TextInput value={editing.engagement_info ?? ''} onChange={(e) => setEditing({ ...editing, engagement_info: e.target.value })} />
            </FormField>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <FormField label="Optional Price (minor units / pence)">
                <TextInput
                  type="number"
                  value={editing.price_cents ?? ''}
                  onChange={(e) => setEditing({ ...editing, price_cents: e.target.value ? Number(e.target.value) : undefined })}
                />
              </FormField>
              <Checkbox
                label="Display price publicly"
                checked={Boolean(editing.show_price)}
                onChange={(e) => setEditing({ ...editing, show_price: e.target.checked })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit">Save Service</Button>
            </div>
          </form>
        )}
      </Dialog>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete service?"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleteTarget) return;
          await apiClient.admin.deleteService(deleteTarget.id);
          setDeleteTarget(null);
          await load();
        }}
      />
    </RequirePermission>
  );
};
