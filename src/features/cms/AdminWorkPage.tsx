import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ContentCategory, MediaAsset, Project, PublicationStatus } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Button, IconButton } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { publicationStatusBadge } from '../../components/ui/Badge';
import { Dialog, ConfirmationDialog } from '../../components/ui/Dialog';
import { FormField } from '../../components/ui/FormField';
import { Checkbox, Select, TextInput, Textarea } from '../../components/ui/Input';
import { MediaPickerModal } from '../../components/media/MediaPickerModal';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminWorkPage: React.FC = () => {
  const { pushToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editing, setEditing] = useState<Partial<Project> | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const load = async () => {
    const [res, site] = await Promise.all([apiClient.admin.listProjects(), apiClient.getSite()]);
    setProjects(res.projects);
    setCategories(res.categories);
    setMedia(site.media);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = projects.filter((p) => statusFilter === 'all' || p.status === statusFilter);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await apiClient.admin.saveProject(editing);
    setEditing(null);
    await load();
    pushToast({ title: 'Project saved', tone: 'success' });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await apiClient.admin.deleteProject(deleteTarget.id);
    setDeleteTarget(null);
    await load();
    pushToast({ title: 'Project deleted', tone: 'info' });
  };

  return (
    <RequirePermission permission="projects.manage">
      <SeoHead title="Work Management — CMS" description="Manage portfolio projects." noindex />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Work & Projects</h1>
          <p className="text-sm text-slate-600">Manage portfolio projects, categories, ordering, and publication status.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </Select>
          <Button
            onClick={() =>
              setEditing({
                title: '',
                slug: '',
                summary: '',
                body: [''],
                category_id: categories[0]?.id,
                role: '',
                period: '2026',
                featured: false,
                display_order: projects.length + 1,
                status: 'draft',
                gallery_media_ids: [],
              })
            }
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Project
          </Button>
        </div>
      </div>

      <Table
        rows={filtered}
        rowKey={(p) => p.id}
        columns={[
          {
            key: 'title',
            header: 'Project',
            render: (p) => (
              <div>
                <p className="font-semibold text-slate-900">{p.title}</p>
                <p className="text-xs font-mono text-slate-500">/{p.slug}</p>
              </div>
            ),
          },
          { key: 'cat', header: 'Category', render: (p) => p.category_name },
          { key: 'order', header: 'Order', align: 'right', render: (p) => p.display_order },
          { key: 'status', header: 'Status', render: (p) => publicationStatusBadge(p.status) },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (p) => (
              <div className="inline-flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(p)}>
                  Edit
                </Button>
                <IconButton label={`Delete ${p.title}`} variant="danger" onClick={() => setDeleteTarget(p)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </div>
            ),
          },
        ]}
      />

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Project' : 'New Project'}
        maxWidthClass="max-w-2xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Title" required>
                <TextInput
                  required
                  value={editing.title ?? ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </FormField>
              <FormField label="Slug">
                <TextInput
                  value={editing.slug ?? ''}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </FormField>
              <FormField label="Category">
                <Select
                  value={editing.category_id ?? categories[0]?.id}
                  onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Status">
                <Select
                  value={editing.status ?? 'draft'}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as PublicationStatus })}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </Select>
              </FormField>
              <FormField label="Role">
                <TextInput
                  value={editing.role ?? ''}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                />
              </FormField>
              <FormField label="Dates / Period">
                <TextInput
                  value={editing.period ?? ''}
                  onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                />
              </FormField>
            </div>

            <FormField label="Summary">
              <Textarea
                rows={2}
                value={editing.summary ?? ''}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              />
            </FormField>

            <FormField label="Body Paragraphs (blank line separated)">
              <Textarea
                rows={4}
                value={(editing.body ?? []).join('\n\n')}
                onChange={(e) => setEditing({ ...editing, body: e.target.value.split('\n\n') })}
              />
            </FormField>

            <div className="flex items-center justify-between gap-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                Cover Image ({media.find((m) => m.id === editing.cover_media_id)?.filename || 'None'})
              </Button>
              <Checkbox
                label="Featured on Home"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Project</Button>
            </div>
          </form>
        )}
      </Dialog>

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          if (editing) setEditing({ ...editing, cover_media_id: asset.id });
          setPickerOpen(false);
        }}
      />

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete project?"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </RequirePermission>
  );
};
