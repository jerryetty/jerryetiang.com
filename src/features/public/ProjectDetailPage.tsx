import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { MediaAsset, Project } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { ResponsiveImage } from '../../components/ui/ResponsiveImage';
import { Skeleton } from '../../components/ui/Skeleton';
import { IconButton } from '../../components/ui/Button';
import { isSafeHttpUrl } from '../../lib/validation';
import { NotFoundPage } from './NotFoundPage';

export const ProjectDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [related, setRelated] = useState<Project[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [lightboxAsset, setLightboxAsset] = useState<MediaAsset | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    Promise.all([apiClient.getProjectBySlug(slug), apiClient.getSite()])
      .then(([res, site]) => {
        if (!active) return;
        setProject(res.project);
        setRelated(res.related);
        setMedia(site.media);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!lightboxAsset) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxAsset(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxAsset]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-14 space-y-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="aspect-[16/9] w-full rounded-lg" />
      </div>
    );
  }

  if (notFound || !project) return <NotFoundPage />;

  const cover = media.find((m) => m.id === project.cover_media_id);
  const gallery = project.gallery_media_ids
    .map((id) => media.find((m) => m.id === id))
    .filter(Boolean) as MediaAsset[];

  return (
    <article className="mx-auto max-w-[1200px] px-6 py-12">
      <SeoHead
        title={project.seo.title || project.title}
        description={project.seo.description || project.summary}
        canonicalPath={`/work/${project.slug}`}
      />

      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Work', href: '/work' },
          { label: project.title },
        ]}
      />

      <header className="mt-6 max-w-3xl">
        <p className="text-xs text-slate-500">
          {project.category_name} · {project.period}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-slate-900 text-balance">
          {project.title}
        </h1>
        <p className="mt-4 text-lg text-slate-600 leading-relaxed">{project.summary}</p>
      </header>

      {cover && (
        <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <ResponsiveImage
            src={cover.url}
            alt={cover.alt_text}
            aspectClassName="aspect-[16/9]"
            priority
          />
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <aside className="lg:col-span-4 space-y-6 border-t border-slate-200 pt-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Role</p>
            <p className="mt-1 text-sm text-slate-900">{project.role}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Period</p>
            <p className="mt-1 text-sm text-slate-900 tabular-nums">{project.period}</p>
          </div>
          {project.client_or_organisation && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Client / Organisation
              </p>
              <p className="mt-1 text-sm text-slate-900">{project.client_or_organisation}</p>
            </div>
          )}
          {project.tools && project.tools.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Methods & Tools
              </p>
              <p className="mt-1 text-sm text-slate-700">{project.tools.join(' · ')}</p>
            </div>
          )}
          {project.external_links && project.external_links.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                External Links
              </p>
              <ul className="mt-2 space-y-1.5">
                {project.external_links.map(
                  (link) =>
                    isSafeHttpUrl(link.url) && (
                      <li key={link.label}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
                        >
                          {link.label}
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </li>
                    )
                )}
              </ul>
            </div>
          )}
        </aside>

        <div className="lg:col-span-8 space-y-6 border-t border-slate-200 pt-6">
          <div className="space-y-4 text-base text-slate-700 leading-relaxed">
            {project.body.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {gallery.length > 0 && (
            <div className="pt-8 border-t border-slate-200">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-4">
                Project Gallery
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {gallery.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setLightboxAsset(asset)}
                    className="text-left group overflow-hidden rounded-lg border border-slate-200 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <ResponsiveImage
                      src={asset.url}
                      alt={asset.alt_text}
                      aspectClassName="aspect-[4/3] transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    {asset.caption && (
                      <p className="p-3 text-xs text-slate-600">{asset.caption}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-10">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-slate-900 mb-6">
            Related Projects
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {related.map((item) => {
              const relCover = media.find((m) => m.id === item.cover_media_id);
              return (
                <Link
                  key={item.id}
                  to={`/work/${item.slug}`}
                  className="group grid grid-cols-3 gap-4 items-center rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-300 transition-colors"
                >
                  <ResponsiveImage
                    src={relCover?.url}
                    alt={relCover?.alt_text || item.title}
                    aspectClassName="aspect-[4/3] rounded"
                  />
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500">{item.category_name}</p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900 group-hover:text-blue-700">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {lightboxAsset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxAsset.alt_text}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-6"
          onClick={() => setLightboxAsset(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <IconButton
                label="Close image lightbox"
                onClick={() => setLightboxAsset(null)}
                className="bg-white text-slate-900 hover:bg-slate-200"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            </div>
            <img
              src={lightboxAsset.url}
              alt={lightboxAsset.alt_text}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-full object-contain rounded-lg"
            />
            {lightboxAsset.caption && (
              <p className="mt-3 text-center text-sm text-slate-200">{lightboxAsset.caption}</p>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
