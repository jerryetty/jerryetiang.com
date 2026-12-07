import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import { ContentCategory, MediaAsset, Project } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { ResponsiveImage } from '../../components/ui/ResponsiveImage';
import { Tabs } from '../../components/ui/Tabs';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { Alert } from '../../components/ui/Alert';

export const WorkArchivePage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiClient.getProjects({ category, page, per_page: 6 }),
      apiClient.getSite(),
    ])
      .then(([projRes, site]) => {
        if (!active) return;
        setProjects(projRes.items);
        setCategories(projRes.categories);
        setTotalPages(projRes.total_pages);
        setTotalItems(projRes.total);
        setMedia(site.media);
        setError(null);
      })
      .catch(() => {
        if (active) setError('Unable to load portfolio projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, page]);

  const tabItems = [
    { id: 'all', label: 'All Projects' },
    ...categories.map((c) => ({ id: c.slug, label: c.name })),
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title="Work — Dr. Jerry R. Etiang"
        description="Published projects, case studies, and technical publications."
        canonicalPath="/work"
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Portfolio Archive</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-slate-900">
            Selected Work
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Published portfolio initiatives and research outputs. Unpublished drafts are excluded from public archives.
          </p>
        </div>

        <Tabs
          items={tabItems}
          activeId={category}
          onChange={(next) => {
            setCategory(next);
            setPage(1);
          }}
        />
      </div>

      <div className="mt-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : error ? (
          <Alert tone="error" title="Archive unavailable" description={error} />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No published projects in this category"
            description="Try selecting another category or check back as new work is published."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {projects.map((proj) => {
                const cover = media.find((m) => m.id === proj.cover_media_id);
                return (
                  <article key={proj.id} className="group flex flex-col">
                    <Link
                      to={`/work/${proj.slug}`}
                      className="block overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      <ResponsiveImage
                        src={cover?.url}
                        alt={cover?.alt_text || proj.title}
                        aspectClassName="aspect-[4/3] transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    </Link>
                    <div className="mt-4">
                      <p className="text-xs text-slate-500">
                        {proj.category_name} · {proj.period}
                        {proj.featured ? ' · Featured' : ''}
                      </p>
                      <h2 className="mt-1.5 text-lg font-semibold text-slate-900">
                        <Link to={`/work/${proj.slug}`} className="hover:text-blue-700 transition-colors">
                          {proj.title}
                        </Link>
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{proj.summary}</p>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-10">
              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={totalItems}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
