import React, { useEffect, useState } from 'react';
import { Eye, Plus, RotateCcw, Save } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ApiRequestError } from '../../mocks/store';
import { useAuth } from '../../lib/auth/AuthContext';
import { ApiErrorDetail, MediaAsset, Page } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FormField } from '../../components/ui/FormField';
import { Checkbox, Select, TextInput, Textarea } from '../../components/ui/Input';
import { publicationStatusBadge } from '../../components/ui/Badge';
import { ConfirmationDialog } from '../../components/ui/Dialog';
import { Alert } from '../../components/ui/Alert';
import { useToast } from '../../components/ui/Toast';
import { BlockEditor } from '../../components/editor/BlockEditor';
import { RequirePermission } from './AdminLayout';

export const AdminPagesPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { pushToast } = useToast();
  const [pages, setPages] = useState<Page[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [selected, setSelected] = useState<Page | null>(null);
  const [dirty, setDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ApiErrorDetail>({});
  const [previewInfo, setPreviewInfo] = useState<{ url: string; expiresAt: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<'publish' | 'unpublish' | 'archive' | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [list, site] = await Promise.all([apiClient.admin.listPages(), apiClient.getSite()]);
    setPages(list);
    setMedia(site.media);
    if (!selected && list.length > 0) setSelected(list[0]);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setFieldErrors({});
    try {
      const saved = await apiClient.admin.savePage(selected);
      setSelected(saved);
      setDirty(false);
      await load();
      pushToast({ title: 'Page saved', description: `"${saved.title}" saved as revision.`, tone: 'success' });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setFieldErrors(err.envelope.error.details ?? {});
        pushToast({ title: 'Validation error', description: err.envelope.error.message, tone: 'error' });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePage = () => {
    setSelected({
      id: '',
      title: 'New Editorial Page',
      slug: `new-page-${Date.now().toString(36)}`,
      status: 'draft',
      template: 'editorial',
      show_in_navigation: false,
      published_at: null,
      scheduled_for: null,
      updated_at: new Date().toISOString(),
      seo: { title: 'New Editorial Page', description: '' },
      blocks: [],
      revisions: [],
    });
    setDirty(true);
    setPreviewInfo(null);
  };

  const handleTransition = async (status: Page['status']) => {
    if (!selected?.id) return;
    const updated = await apiClient.admin.transitionPage(selected.id, status);
    setSelected(updated);
    setConfirmAction(null);
    await load();
    pushToast({ title: `Page ${status}`, description: `"${updated.title}" is now ${status}.`, tone: 'success' });
  };

  const handleIssuePreview = async () => {
    if (!selected?.id) return;
    const res = await apiClient.admin.createPreview(selected.id);
    setPreviewInfo({ url: res.preview_url, expiresAt: res.expires_at });
  };

  const handleRestoreRevision = async (revId: string) => {
    if (!selected?.id) return;
    const restored = await apiClient.admin.restoreRevision(selected.id, revId);
    setSelected(restored);
    setDirty(false);
    await load();
    pushToast({ title: 'Revision restored', description: 'Created a new revision from historical snapshot.', tone: 'info' });
  };

  const canPublish = hasPermission('pages.publish');

  return (
    <RequirePermission permission="pages.read">
      <SeoHead title="Pages & Block Editor — CMS" description="Manage pages and typed blocks." noindex />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Pages & Block Editor</h1>
          <p className="text-sm text-slate-600">
            Manage page metadata, schema-validated blocks, expiring draft previews, and revision history.
          </p>
        </div>
        {hasPermission('pages.write') && (
          <Button onClick={handleCreatePage}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Page
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="sm" className="lg:col-span-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-2 py-1">
            All Pages ({pages.length})
          </h2>
          <ul className="divide-y divide-slate-100">
            {pages.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(p);
                    setDirty(false);
                    setFieldErrors({});
                    setPreviewInfo(null);
                  }}
                  className={`w-full text-left px-3 py-3 rounded-md transition-colors ${
                    selected?.id === p.id ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 truncate">{p.title}</span>
                    {publicationStatusBadge(p.status)}
                  </div>
                  <p className="text-xs font-mono text-slate-500 mt-1">/{p.slug}</p>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="lg:col-span-8 space-y-6">
          {selected && (
            <>
              {dirty && (
                <Alert
                  tone="warning"
                  title="Unsaved changes"
                  description="Save your edits before navigating away or publishing."
                />
              )}

              {previewInfo && (
                <Alert
                  tone="info"
                  title="Expiring draft preview ready"
                  description={`Valid until ${new Date(previewInfo.expiresAt).toLocaleTimeString('en-GB')}.`}
                  action={
                    <a
                      href={previewInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-blue-700 underline"
                    >
                      Open Authorized Preview →
                    </a>
                  }
                />
              )}

              <Card className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {selected.id ? `Editing: ${selected.title}` : 'Create Draft Page'}
                    </h2>
                    {publicationStatusBadge(selected.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {selected.id && (
                      <Button type="button" variant="outline" size="sm" onClick={handleIssuePreview}>
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        Draft Preview
                      </Button>
                    )}
                    {hasPermission('pages.write') && (
                      <Button type="button" size="sm" loading={saving} onClick={handleSave}>
                        <Save className="h-4 w-4" aria-hidden="true" />
                        Save
                      </Button>
                    )}
                    {selected.id && (
                      <>
                        {selected.status !== 'published' ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={!canPublish}
                            title={!canPublish ? 'Requires pages.publish permission' : undefined}
                            onClick={() => setConfirmAction('publish')}
                          >
                            Publish
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!canPublish}
                            onClick={() => setConfirmAction('unpublish')}
                          >
                            Unpublish
                          </Button>
                        )}
                        {selected.status !== 'archived' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            disabled={!canPublish}
                            onClick={() => setConfirmAction('archive')}
                          >
                            Archive
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {!canPublish && (
                  <p className="text-xs text-slate-500">
                    Note: Your role can edit drafts but cannot publish/unpublish/archive without the <code className="font-mono">pages.publish</code> permission.
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Page Title" htmlFor="pg-title" required error={fieldErrors.title}>
                    <TextInput
                      id="pg-title"
                      value={selected.title}
                      hasError={Boolean(fieldErrors.title)}
                      onChange={(e) => {
                        setSelected({ ...selected, title: e.target.value });
                        setDirty(true);
                      }}
                    />
                  </FormField>
                  <FormField label="URL Slug" htmlFor="pg-slug" required error={fieldErrors.slug}>
                    <TextInput
                      id="pg-slug"
                      value={selected.slug}
                      hasError={Boolean(fieldErrors.slug)}
                      onChange={(e) => {
                        setSelected({ ...selected, slug: e.target.value });
                        setDirty(true);
                      }}
                    />
                  </FormField>
                  <FormField label="Template" htmlFor="pg-tpl">
                    <Select
                      id="pg-tpl"
                      value={selected.template}
                      onChange={(e) => {
                        setSelected({ ...selected, template: e.target.value as Page['template'] });
                        setDirty(true);
                      }}
                    >
                      <option value="editorial">Editorial</option>
                      <option value="landing">Landing</option>
                      <option value="archive">Archive</option>
                      <option value="legal">Legal</option>
                    </Select>
                  </FormField>
                  <div className="flex items-end pb-1">
                    <Checkbox
                      label="Show in navigation (independent of publication)"
                      checked={selected.show_in_navigation}
                      onChange={(e) => {
                        setSelected({ ...selected, show_in_navigation: e.target.checked });
                        setDirty(true);
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <FormField label="SEO Title" htmlFor="pg-seo-title">
                    <TextInput
                      id="pg-seo-title"
                      value={selected.seo.title}
                      onChange={(e) => {
                        setSelected({ ...selected, seo: { ...selected.seo, title: e.target.value } });
                        setDirty(true);
                      }}
                    />
                  </FormField>
                  <FormField label="SEO Description" htmlFor="pg-seo-desc">
                    <Textarea
                      id="pg-seo-desc"
                      rows={2}
                      value={selected.seo.description}
                      onChange={(e) => {
                        setSelected({ ...selected, seo: { ...selected.seo, description: e.target.value } });
                        setDirty(true);
                      }}
                    />
                  </FormField>
                </div>
              </Card>

              <Card className="space-y-4">
                <h3 className="text-base font-semibold text-slate-900">Typed Page Blocks</h3>
                <BlockEditor
                  blocks={selected.blocks}
                  media={media}
                  onChange={(blocks) => {
                    setSelected({ ...selected, blocks });
                    setDirty(true);
                  }}
                />
              </Card>

              {selected.revisions.length > 0 && (
                <Card className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-900">Revision History</h3>
                  <ul className="divide-y divide-slate-100">
                    {selected.revisions.map((rev) => (
                      <li key={rev.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                        <div>
                          <span className="font-mono text-xs text-slate-500 mr-2">v{rev.version}</span>
                          <span className="font-medium text-slate-900">{rev.note}</span>
                          <span className="text-xs text-slate-500 ml-2">by {rev.author_name}</span>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleRestoreRevision(rev.id)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Restore
                        </Button>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        tone={confirmAction === 'archive' ? 'danger' : 'primary'}
        title={`Confirm ${confirmAction ?? ''} action`}
        message={
          confirmAction === 'publish'
            ? `Publishing "${selected?.title}" makes it live on the public website.`
            : confirmAction === 'unpublish'
              ? `Unpublishing "${selected?.title}" removes it from public routes.`
              : `Archiving "${selected?.title}" removes it from public routes and active page listings.`
        }
        confirmLabel={confirmAction === 'publish' ? 'Publish Page' : confirmAction === 'unpublish' ? 'Unpublish' : 'Archive'}
        onConfirm={() => {
          if (confirmAction === 'publish') return handleTransition('published');
          if (confirmAction === 'unpublish') return handleTransition('draft');
          if (confirmAction === 'archive') return handleTransition('archived');
        }}
      />
    </RequirePermission>
  );
};
