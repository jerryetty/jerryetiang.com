import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { useAuth } from '../../lib/auth/AuthContext';
import { Enquiry, User } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Button } from '../../components/ui/Button';
import { TextInput, Select, Textarea } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { StatusBadge } from '../../components/ui/Badge';
import { Drawer } from '../../components/ui/Drawer';
import { FormField } from '../../components/ui/FormField';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminEnquiriesPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { pushToast } = useToast();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [noteBody, setNoteBody] = useState('');

  const canManage = hasPermission('enquiries.manage');

  const load = async () => {
    const list = await apiClient.admin.listEnquiries();
    setEnquiries(list);
    if (hasPermission('users.manage')) {
      setUsers(await apiClient.admin.listUsers());
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = enquiries.filter((e) => {
    const matchesQuery = `${e.name} ${e.email} ${e.subject_category} ${e.organisation ?? ''}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const handleExportCsv = () => {
    const header = 'ID,Name,Category,Status,Created\n';
    const rows = filtered
      .map((e) => `"${e.id}","${e.name.replace(/"/g, '""')}","${e.subject_category}","${e.status}","${e.created_at}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enquiries-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <RequirePermission permission="enquiries.read">
      <SeoHead title="Enquiries — CMS" description="Manage contact and service enquiries." noindex />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Enquiries</h1>
          <p className="text-sm text-slate-600">Review, assign, annotate, and update status for inbound enquiries.</p>
        </div>
        {canManage && (
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <TextInput
          placeholder="Search enquiries..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-sm"
          aria-label="Search enquiries"
        />
        <Select
          aria-label="Filter enquiries by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-44"
        >
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="in_review">In Review</option>
          <option value="responded">Responded</option>
          <option value="archived">Archived</option>
        </Select>
      </div>

      <Table
        rows={filtered}
        rowKey={(e) => e.id}
        columns={[
          {
            key: 'sender',
            header: 'Sender',
            render: (e) => (
              <div>
                <p className="font-semibold text-slate-900">{e.name}</p>
                <p className="text-xs text-slate-500">{e.organisation || 'Individual'}</p>
              </div>
            ),
          },
          { key: 'cat', header: 'Category', render: (e) => e.subject_category },
          {
            key: 'status',
            header: 'Status',
            render: (e) => (
              <StatusBadge
                label={e.status.replace('_', ' ')}
                tone={e.status === 'new' ? 'info' : e.status === 'responded' ? 'success' : 'neutral'}
              />
            ),
          },
          {
            key: 'assigned',
            header: 'Assignee',
            render: (e) => <span className="text-xs text-slate-600">{e.assigned_to_name || 'Unassigned'}</span>,
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (e) => (
              <Button size="sm" variant="outline" onClick={() => setSelected(e)}>
                View
              </Button>
            ),
          },
        ]}
      />

      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title="Enquiry Detail">
        {selected && (
          <div className="space-y-5 text-sm">
            <div>
              <p className="font-semibold text-slate-900">{selected.name}</p>
              <p className="text-slate-600">{selected.email}</p>
              {selected.telephone && <p className="text-xs text-slate-500 mt-0.5">{selected.telephone}</p>}
              {selected.service_title && (
                <p className="mt-2 text-xs text-blue-700 font-medium">
                  Linked Service: {selected.service_title}
                </p>
              )}
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-slate-800 whitespace-pre-wrap">
              {selected.message}
            </div>

            {canManage && (
              <div className="space-y-4 border-t border-slate-200 pt-4">
                <FormField label="Status">
                  <Select
                    value={selected.status}
                    onChange={async (e) => {
                      const updated = await apiClient.admin.updateEnquiry(selected.id, {
                        status: e.target.value as Enquiry['status'],
                      });
                      setSelected(updated);
                      await load();
                      pushToast({ title: 'Enquiry status updated', tone: 'success' });
                    }}
                  >
                    <option value="new">New</option>
                    <option value="in_review">In Review</option>
                    <option value="responded">Responded</option>
                    <option value="archived">Archived</option>
                  </Select>
                </FormField>

                {users.length > 0 && (
                  <FormField label="Assign To">
                    <Select
                      value={selected.assigned_to_user_id ?? ''}
                      onChange={async (e) => {
                        const assignee = users.find((u) => u.id === e.target.value);
                        const updated = await apiClient.admin.updateEnquiry(selected.id, {
                          assigned_to_user_id: assignee?.id || undefined,
                          assigned_to_name: assignee?.name || undefined,
                        });
                        setSelected(updated);
                        await load();
                      }}
                    >
                      <option value="">Unassigned</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </Select>
                  </FormField>
                )}

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!noteBody.trim()) return;
                    const updated = await apiClient.admin.updateEnquiry(selected.id, { add_note: noteBody });
                    setSelected(updated);
                    setNoteBody('');
                    await load();
                    pushToast({ title: 'Internal note added', tone: 'success' });
                  }}
                  className="space-y-2"
                >
                  <FormField label="Add Internal Note">
                    <Textarea rows={2} value={noteBody} onChange={(e) => setNoteBody(e.target.value)} />
                  </FormField>
                  <Button type="submit" size="sm">Save Note</Button>
                </form>
              </div>
            )}

            {selected.notes.length > 0 && (
              <div className="border-t border-slate-200 pt-4 space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Internal Notes</p>
                {selected.notes.map((n) => (
                  <div key={n.id} className="rounded border border-slate-200 p-3">
                    <p className="text-xs font-medium text-slate-700">{n.author_name}</p>
                    <p className="mt-1 text-sm text-slate-800">{n.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </RequirePermission>
  );
};
