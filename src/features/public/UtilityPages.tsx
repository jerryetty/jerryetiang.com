import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, Eye } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { MediaAsset, Page, Product, Project, SearchResult, Service } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { BlockRenderer } from '../../components/editor/BlockRenderer';
import { TextInput } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Alert } from '../../components/ui/Alert';
import { NotFoundPage } from './NotFoundPage';

export const SearchPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);

  const runSearch = async (q: string) => {
    setQuery(q);
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    const res = await apiClient.search(q);
    setResults(res);
    setSearched(true);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title="Search Archive — Dr. Jerry R. Etiang"
        description="Search published projects, services, and shop editions."
        canonicalPath="/search"
      />
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-slate-900">
        Search Published Archive
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Searches only published projects, services, and products.
      </p>
      <div className="mt-6 max-w-xl flex gap-2">
        <TextInput
          value={query}
          onChange={(e) => runSearch(e.target.value)}
          placeholder="Search projects, services, editions..."
          aria-label="Search published content"
        />
        <Button type="button" onClick={() => runSearch(query)}>
          <SearchIcon className="h-4 w-4" aria-hidden="true" />
          Search
        </Button>
      </div>

      <div className="mt-8">
        {!searched ? (
          <p className="text-sm text-slate-500">Enter a keyword above to search published entries.</p>
        ) : results.length === 0 ? (
          <EmptyState
            title="No matching published entries"
            description={`No published projects, services, or products matched "${query}".`}
          />
        ) : (
          <ul className="divide-y divide-slate-200 border-y border-slate-200 bg-white rounded-lg">
            {results.map((r) => (
              <li key={`${r.type}-${r.id}`} className="p-5 hover:bg-slate-50 transition-colors">
                <p className="text-xs text-slate-500 capitalize">
                  {r.type} · {r.category}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">
                  <Link to={r.href} className="hover:text-blue-700">
                    {r.title}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-slate-600 line-clamp-2">{r.summary}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export const LegalPage: React.FC = () => {
  const { slug = 'privacy' } = useParams();
  const [page, setPage] = useState<Page | null>(null);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setNotFound(false);
    Promise.all([apiClient.getPageBySlug(`legal/${slug}`), apiClient.getSite()])
      .then(([p, site]) => {
        if (!active) return;
        setPage(p);
        setMedia(site.media);
      })
      .catch(() => {
        if (active) setNotFound(true);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (notFound) return <NotFoundPage />;
  if (!page) return null;

  return (
    <div>
      <SeoHead
        title={page.seo.title || page.title}
        description={page.seo.description}
        canonicalPath={`/legal/${slug}`}
      />
      {page.blocks.map((block) => (
        <BlockRenderer
          key={block.id}
          block={block}
          context={{ media, projects: [], services: [], products: [] }}
        />
      ))}
    </div>
  );
};

export const PreviewPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [page, setPage] = useState<Page | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ctx, setCtx] = useState<{
    media: MediaAsset[];
    projects: Project[];
    services: Service[];
    products: Product[];
  }>({ media: [], projects: [], services: [], products: [] });

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient.verifyPreview(token),
      apiClient.getSite(),
      apiClient.getProjects(),
      apiClient.getServices(),
      apiClient.getProducts(),
    ])
      .then(([p, site, proj, svc, prod]) => {
        if (!active) return;
        setPage(p);
        setCtx({
          media: site.media,
          projects: proj.items,
          services: svc.items,
          products: prod.items,
        });
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Preview link expired or invalid.');
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (error) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-16">
        <Alert tone="error" title="Draft preview unavailable" description={error} />
      </div>
    );
  }
  if (!page) return null;

  return (
    <>
      <SeoHead title={`Preview: ${page.title}`} description={page.seo.description} noindex />
      <div className="bg-amber-50 border-b border-amber-200 px-6 py-3">
        <div className="mx-auto max-w-[1200px] flex items-center justify-between gap-4 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Authorized Draft Preview — "{page.title}" (Status: {page.status})</span>
          </div>
          <Link to="/admin/pages" className="underline font-medium">
            Return to CMS Editor
          </Link>
        </div>
      </div>
      {page.blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} context={{ ...ctx, isAdminPreview: true }} />
      ))}
    </>
  );
};
