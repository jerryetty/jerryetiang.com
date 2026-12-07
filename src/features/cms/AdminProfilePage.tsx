import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ProfileData, ProfileEntry } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Card } from '../../components/ui/Card';
import { FormField } from '../../components/ui/FormField';
import { Checkbox, Select, TextInput, Textarea } from '../../components/ui/Input';
import { Button, IconButton } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminProfilePage: React.FC = () => {
  const { pushToast } = useToast();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiClient.admin.getProfile().then(setProfile);
  }, []);

  if (!profile) return null;

  const handleSave = async () => {
    setSaving(true);
    const saved = await apiClient.admin.saveProfile(profile);
    setProfile(saved);
    setSaving(false);
    pushToast({ title: 'Profile updated', description: 'Biography and structured entries saved.', tone: 'success' });
  };

  const addEntry = () => {
    const entry: ProfileEntry = {
      id: `prof_${Date.now()}`,
      entry_type: 'experience',
      title: 'New Entry Title',
      organisation: 'Organisation',
      period: '2026',
      description: '',
      display_order: profile.entries.length + 1,
      verified_placeholder: true,
    };
    setProfile({ ...profile, entries: [...profile.entries, entry] });
  };

  const updateEntry = (id: string, patch: Partial<ProfileEntry>) => {
    setProfile({
      ...profile,
      entries: profile.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  return (
    <RequirePermission permission="pages.write">
      <SeoHead title="Profile & Credentials — CMS" description="Manage biography and structured credentials." noindex />

      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Profile & Credentials</h1>
          <p className="text-sm text-slate-600">
            Manage biography, education, experience, credentials, awards, affiliations, and CV document.
          </p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Profile
        </Button>
      </div>

      <div className="space-y-6">
        <Card className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Full Name">
              <TextInput
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              />
            </FormField>
            <FormField label="Headline">
              <TextInput
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              />
            </FormField>
          </div>
          <FormField label="Short Introduction">
            <Textarea
              rows={2}
              value={profile.short_bio}
              onChange={(e) => setProfile({ ...profile, short_bio: e.target.value })}
            />
          </FormField>
          <FormField label="Full Biography Paragraphs (blank line separated)">
            <Textarea
              rows={5}
              value={profile.biography_paragraphs.join('\n\n')}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  biography_paragraphs: e.target.value.split('\n\n').filter(Boolean),
                })
              }
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <FormField label="CV Document Filename">
              <TextInput
                value={profile.cv_document?.filename ?? ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    cv_document: e.target.value
                      ? {
                          filename: e.target.value,
                          url: profile.cv_document?.url || '#cv-document',
                          updated_at: new Date().toISOString(),
                        }
                      : null,
                  })
                }
              />
            </FormField>
            <Checkbox
              label="Mark public profile with placeholder disclaimer banner"
              checked={profile.is_placeholder}
              onChange={(e) => setProfile({ ...profile, is_placeholder: e.target.checked })}
            />
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Education, Experience, Credentials, Awards & Affiliations
            </h2>
            <Button type="button" size="sm" variant="outline" onClick={addEntry}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Entry
            </Button>
          </div>

          <div className="space-y-4">
            {profile.entries.map((entry) => (
              <div key={entry.id} className="rounded-lg border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <Select
                    value={entry.entry_type}
                    onChange={(e) =>
                      updateEntry(entry.id, { entry_type: e.target.value as ProfileEntry['entry_type'] })
                    }
                    className="max-w-xs"
                  >
                    <option value="education">Education</option>
                    <option value="experience">Experience</option>
                    <option value="credential">Credential</option>
                    <option value="award">Award</option>
                    <option value="affiliation">Affiliation</option>
                  </Select>
                  <IconButton
                    label="Remove entry"
                    variant="danger"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        entries: profile.entries.filter((x) => x.id !== entry.id),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FormField label="Title">
                    <TextInput
                      value={entry.title}
                      onChange={(e) => updateEntry(entry.id, { title: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Organisation">
                    <TextInput
                      value={entry.organisation}
                      onChange={(e) => updateEntry(entry.id, { organisation: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Period">
                    <TextInput
                      value={entry.period}
                      onChange={(e) => updateEntry(entry.id, { period: e.target.value })}
                    />
                  </FormField>
                </div>
                <FormField label="Description">
                  <Textarea
                    rows={2}
                    value={entry.description}
                    onChange={(e) => updateEntry(entry.id, { description: e.target.value })}
                  />
                </FormField>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </RequirePermission>
  );
};
