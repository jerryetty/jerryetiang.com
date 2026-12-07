import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import { MediaAsset, Page, Product, ProfileData, Project, Service } from '../../types';
import { BlockRenderer } from '../../components/editor/BlockRenderer';
import { SeoHead } from '../../components/layout/SeoHead';
import { Skeleton } from '../../components/ui/Skeleton';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';

export const HomePage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [site, homePage, prof, projRes, svcRes, prodRes] = await Promise.all([
        apiClient.getSite(),
        apiClient.getPageBySlug('home'),
        apiClient.getProfile(),
        apiClient.getProjects({ per_page: 6 }),
        apiClient.getServices(),
        apiClient.getProducts(),
      ]);
      setMedia(site.media);
      setPage(homePage);
      setProfile(prof);
      setProjects(projRes.items);
      setServices(svcRes.items);
      setProducts(prodRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-16 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-3/4" />
            <Skeleton className="h-20 w-5/6" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="aspect-[3/4] w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-16">
        <Alert
          tone="error"
          title="Unable to load Home page"
          description={error || 'Content could not be retrieved.'}
          action={<Button onClick={load}>Retry</Button>}
        />
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={page.seo.title}
        description={page.seo.description}
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: 'Dr. Jerry R. Etiang',
          url: 'https://www.jerryetiang.com/',
        }}
      />

      {page.blocks.map((block) => (
        <BlockRenderer
          key={block.id}
          block={block}
          context={{ media, projects, services, products }}
        />
      ))}

      {profile && (
        <section className="mx-auto max-w-[1200px] px-6 py-14 border-t border-slate-200">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Biography & Credentials
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900">
                {profile.full_name}
              </h2>
            </div>
            <div className="lg:col-span-8">
              <p className="text-base text-slate-700 leading-relaxed">{profile.short_bio}</p>
              <div className="mt-5">
                <Link to="/about" className="text-sm font-medium text-blue-700 hover:text-blue-800">
                  Read full biography and structured profile →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
};
