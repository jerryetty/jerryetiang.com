import React, { useEffect, useState } from 'react';
import { Upload, Grid, List, Trash2 } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ApiRequestError } from '../../mocks/store';
import { MediaAsset } from '../../types';
import { validateUploadFile } from '../../lib/validation';
import { SeoHead } from '../../components/layout/SeoHead';
import { Button, IconButton } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { TextInput } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Dialog, ConfirmationDialog } from '../../components/ui/Dialog';
import { FormField } from '../../components/ui/FormField';
import { ResponsiveImage } from '../../components/ui/ResponsiveImage';
import { Alert } from '../../components/ui/Alert';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminMediaPage: React.FC = () => {
  const { pushToast } = useToast();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [query, setQuery] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [forceWarning, setForceWarning] = useState<string | null>(null);

  const load = async () => {
    const list = await apiClient.admin.listMedia();
    setAssets(list);
  };

  useEffect(() => {
    load();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const err = validateUploadFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    await apiClient.admin.uploadMedia({
      filename: file.name,
      mime_type: file.type || 'image/jpeg',
      size_bytes: file.size,
      url: objectUrl,
      alt_text: file.name.replace(/\.[^.]+$/, ''),
      tags: ['uploaded'],
    });
    await load();
    pushToast({ title: 'Asset uploaded', description: file.name, tone: 'success' });
  };

  const handleDelete = async (force = false) => {
    if (!deleteTarget) return;
    try {
      await apiClient.admin.deleteMedia(deleteTarget.id, force);
      setDeleteTarget(null);
      setForceWarning(null);
      await load();
      pushToast({ title: 'Media deleted', tone: 'info' });
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 409) {
        setForceWarning(err.envelope.error.message);
      }
    }
  };

  const filtered = assets.filter((a) =>
    `${a.filename} ${a.alt_text} ${a.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <RequirePermission permission="media.manage">
      <SeoHead title="Media Library — CMS" description="Upload and manage media assets." noindex />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Media Library</h1>
          <p className="text-sm text-slate-600">
            Accepted formats: JPEG, PNG, WebP, PDF (max 10 MB). Referenced media cannot be silently deleted.
          </p>
        </div>

        <label className="cursor-pointer inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>Upload Media</span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      {uploadError && (
        <Alert tone="error" title="Upload rejected" description={uploadError} className="mb-4" />
      )}

      <div className="flex items-center justify-between gap-4 mb-6">
        <TextInput
          placeholder="Filter by filename, alt text, or tag..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
          aria-label="Search media library"
        />
        <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1">
          <IconButton
            size="sm"
            label="Grid view"
            onClick={() => setViewMode('grid')}
            className={viewMode === 'grid' ? 'bg-slate-100 text-slate-900' : ''}
          >
            <Grid className="h-4 w-4" aria-hidden="true" />
          </IconButton>
          <IconButton
            size="sm"
            label="Table view"
            onClick={() => setViewMode('table')}
            className={viewMode === 'table' ? 'bg-slate-100 text-slate-900' : ''}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filtered.map((asset) => (
            <Card key={asset.id} padding="sm" className="flex flex-col justify-between space-y-3">
              <div>
                <ResponsiveImage
                  src={asset.url}
                  alt={asset.alt_text}
                  aspectClassName="aspect-[4/3] rounded"
                />
                <p className="mt-2.5 text-sm font-semibold text-slate-900 truncate">{asset.filename}</p>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{asset.alt_text}</p>
                <p className="text-xs font-mono text-slate-400 mt-1 tabular-nums">
                  {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ''}
                  {Math.round(asset.size_bytes / 1024)} KB · {asset.referenced_by.length} ref(s)
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <Button size="sm" variant="outline" onClick={() => setEditing(asset)}>
                  Edit Metadata
                </Button>
                <IconButton
                  size="sm"
                  variant="danger"
                  label={`Delete ${asset.filename}`}
                  onClick={() => {
                    setForceWarning(null);
                    setDeleteTarget(asset);
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Table
          rows={filtered}
          rowKey={(a) => a.id}
          columns={[
            { key: 'file', header: 'Filename', render: (a) => <span className="font-medium">{a.filename}</span> },
            { key: 'alt', header: 'Alt Text', render: (a) => <span className="text-xs text-slate-600">{a.alt_text}</span> },
            { key: 'refs', header: 'References', align: 'right', render: (a) => a.referenced_by.length },
            {
              key: 'actions',
              header: 'Actions',
              align: 'right',
              render: (a) => (
                <div className="inline-flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(a)}>Edit</Button>
                  <IconButton size="sm" variant="danger" label={`Delete ${a.filename}`} onClick={() => { setForceWarning(null); setDeleteTarget(a); }}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>
              ),
            },
          ]}
        />
      )}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title="Media Metadata">
        {editing && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiClient.admin.updateMedia(editing.id, {
                alt_text: editing.alt_text,
                caption: editing.caption,
                attribution: editing.attribution,
                licence: editing.licence,
                tags: editing.tags,
              });
              setEditing(null);
              await load();
              pushToast({ title: 'Media metadata saved', tone: 'success' });
            }}
            className="space-y-4"
          >
            <FormField label="Alt Text (Required for accessibility)" required>
              <TextInput
                required
                value={editing.alt_text}
                onChange={(e) => setEditing({ ...editing, alt_text: e.target.value })}
              />
            </FormField>
            <FormField label="Caption">
              <TextInput
                value={editing.caption ?? ''}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Attribution">
                <TextInput
                  value={editing.attribution ?? ''}
                  onChange={(e) => setEditing({ ...editing, attribution: e.target.value })}
                />
              </FormField>
              <FormField label="Licence">
                <TextInput
                  value={editing.licence ?? ''}
                  onChange={(e) => setEditing({ ...editing, licence: e.target.value })}
                />
              </FormField>
            </div>
            <FormField label="Tags (comma-separated)">
              <TextInput
                value={editing.tags.join(', ')}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                  })
                }
              />
            </FormField>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit">Save Metadata</Button>
            </div>
          </form>
        )}
      </Dialog>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          setDeleteTarget(null);
          setForceWarning(null);
        }}
        title={forceWarning ? 'Media is referenced by content' : 'Delete media asset?'}
        message={
          forceWarning ||
          `Remove "${deleteTarget?.filename}" from the media library?${
            deleteTarget && deleteTarget.referenced_by.length > 0
              ? ` Warning: referenced by ${deleteTarget.referenced_by.map((r) => r.title).join(', ')}.`
              : ''
          }`
        }
        confirmLabel={forceWarning ? 'Force Delete Anyway' : 'Delete Media'}
        onConfirm={() => handleDelete(Boolean(forceWarning))}
      />
    </RequirePermission>
  );
};
