import React, { useEffect, useState } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { MediaAsset, ProfileData, ProfileEntry } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { ResponsiveImage } from '../../components/ui/ResponsiveImage';
import { Tabs } from '../../components/ui/Tabs';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { isSafeHttpUrl } from '../../lib/validation';

const ENTRY_GROUPS: Array<{ id: ProfileEntry['entry_type'] | 'all'; label: string }> = [
  { id: 'all', label: 'All Records' },
  { id: 'education', label: 'Education' },
  { id: 'experience', label: 'Experience' },
  { id: 'credential', label: 'Credentials' },
  { id: 'award', label: 'Awards' },
  { id: 'affiliation', label: 'Affiliations' },
];

export const AboutPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [portrait, setPortrait] = useState<MediaAsset | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<string>('all');

  useEffect(() => {
    let active = true;
    Promise.all([apiClient.getProfile(), apiClient.getSite()]).then(([prof, site]) => {
      if (!active) return;
      setProfile(prof);
      setPortrait(site.media.find((m) => m.id === prof.portrait_media_id));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading || !profile) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-16 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const timelineEntries = profile.entries.filter(
    (e) => (e.entry_type === 'education' || e.entry_type === 'experience') && (activeTab === 'all' || activeTab === e.entry_type)
  );
  const credentialEntries = profile.entries.filter(
    (e) =>
      (e.entry_type === 'credential' || e.entry_type === 'award' || e.entry_type === 'affiliation') &&
      (activeTab === 'all' || activeTab === e.entry_type)
  );

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title={`About — ${profile.full_name}`}
        description={profile.short_bio}
        canonicalPath="/about"
      />

      {profile.is_placeholder && (
        <Alert
          tone="info"
          title="Placeholder Biographical Content"
          description="These biographical paragraphs and structured entries are clearly marked placeholders managed in the CMS Profile module awaiting final owner sign-off."
          className="mb-10"
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4 space-y-6">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <ResponsiveImage
              src={portrait?.url}
              alt={portrait?.alt_text || `${profile.full_name} studio portrait placeholder`}
              aspectClassName="aspect-[3/4]"
              priority
            />
          </div>

          {profile.cv_document && (
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Curriculum Vitae
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900 truncate">
                {profile.cv_document.filename}
              </p>
              <a
                href={profile.cv_document.url}
                download={profile.cv_document.filename}
                className="mt-3 inline-block"
              >
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Profile PDF
                </Button>
              </a>
            </div>
          )}

          {profile.external_links.length > 0 && (
            <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                External Profiles
              </p>
              <ul className="space-y-2">
                {profile.external_links.map(
                  (link) =>
                    isSafeHttpUrl(link.url) && (
                      <li key={link.label}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
                        >
                          <span>{link.label}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </li>
                    )
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Biography & Credentials</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-slate-900">
            {profile.full_name}
          </h1>
          <p className="mt-3 text-lg text-slate-600">{profile.headline}</p>

          <div className="mt-8 space-y-4 text-base text-slate-700 leading-relaxed border-t border-slate-200 pt-8">
            {profile.biography_paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-12 border-t border-slate-200 pt-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-slate-900">
                Structured Record
              </h2>
              <Tabs items={ENTRY_GROUPS} activeId={activeTab} onChange={setActiveTab} />
            </div>

            {timelineEntries.length > 0 && (
              <div className="mb-10">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
                  Timeline — Education & Experience
                </h3>
                <ol className="divide-y divide-slate-200 border-y border-slate-200">
                  {timelineEntries.map((entry) => (
                    <li key={entry.id} className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                      <span className="sm:col-span-3 text-xs font-mono text-slate-500 tabular-nums">
                        {entry.period}
                      </span>
                      <div className="sm:col-span-9">
                        <p className="text-xs text-slate-500 capitalize">{entry.entry_type}</p>
                        <h4 className="text-base font-semibold text-slate-900">{entry.title}</h4>
                        <p className="text-sm text-slate-700">{entry.organisation}</p>
                        <p className="mt-1.5 text-sm text-slate-600">{entry.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {credentialEntries.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
                  Credentials, Awards & Affiliations
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {credentialEntries.map((entry) => (
                    <div key={entry.id} className="rounded-lg border border-slate-200 bg-white p-5">
                      <p className="text-xs text-slate-500 capitalize">
                        {entry.entry_type} · {entry.period}
                      </p>
                      <h4 className="mt-1 text-base font-semibold text-slate-900">{entry.title}</h4>
                      <p className="text-sm text-slate-700">{entry.organisation}</p>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{entry.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
