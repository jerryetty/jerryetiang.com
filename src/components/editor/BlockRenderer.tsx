import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { MediaAsset, PageBlock, Product, Project, Service } from '../../types';
import { ResponsiveImage } from '../ui/ResponsiveImage';
import { Button } from '../ui/Button';
import { formatMoney, isAllowedVideoEmbedUrl } from '../../lib/validation';

export interface BlockContextData {
  media: MediaAsset[];
  projects: Project[];
  services: Service[];
  products: Product[];
  isAdminPreview?: boolean;
}

function findMedia(media: MediaAsset[], id?: string): MediaAsset | undefined {
  if (!id) return undefined;
  return media.find((m) => m.id === id);
}

export const BlockRenderer: React.FC<{ block: PageBlock; context: BlockContextData }> = ({
  block,
  context,
}) => {
  const data = block.data ?? {};

  switch (block.type) {
    case 'hero': {
      const img = findMedia(context.media, data.image_id as string | undefined);
      const primary = data.primary_action as { label?: string; href?: string } | undefined;
      const secondary = data.secondary_action as { label?: string; href?: string } | undefined;
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              {typeof data.eyebrow === 'string' && data.eyebrow && (
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-blue-700 mb-4">
                  {data.eyebrow}
                </p>
              )}
              <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-slate-900 text-balance max-w-2xl">
                {String(data.heading || '')}
              </h1>
              {typeof data.body === 'string' && data.body && (
                <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  {data.body}
                </p>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {primary?.label && primary?.href && (
                  <Link to={primary.href}>
                    <Button size="lg">
                      {primary.label}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                )}
                {secondary?.label && secondary?.href && (
                  <Link to={secondary.href}>
                    <Button variant="outline" size="lg">
                      {secondary.label}
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full overflow-hidden rounded-lg border border-slate-200 bg-white">
                <ResponsiveImage
                  src={img?.url}
                  alt={img?.alt_text || 'Studio editorial visual'}
                  aspectClassName="aspect-[3/4] lg:aspect-auto lg:h-full min-h-[340px]"
                  priority
                  fallbackTitle="Approved Portrait Placeholder"
                />
              </div>
            </div>
          </div>
        </section>
      );
    }

    case 'rich_text': {
      const paragraphs = Array.isArray(data.paragraphs)
        ? (data.paragraphs as string[])
        : typeof data.body === 'string'
          ? data.body.split('\n\n')
          : [];
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-10">
          <div className="max-w-3xl">
            {typeof data.heading === 'string' && data.heading && (
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900 mb-4 text-balance">
                {data.heading}
              </h2>
            )}
            <div className="space-y-4 text-base text-slate-700 leading-relaxed">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'image_text': {
      const img = findMedia(context.media, data.image_id as string | undefined);
      const imageRight = data.layout === 'image_right';
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-12 border-t border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className={`md:col-span-6 ${imageRight ? 'md:order-2' : ''}`}>
              <ResponsiveImage
                src={img?.url}
                alt={img?.alt_text || String(data.heading || 'Editorial media')}
                aspectClassName="aspect-[4/3] rounded-lg border border-slate-200"
              />
            </div>
            <div className={`md:col-span-6 ${imageRight ? 'md:order-1' : ''}`}>
              {typeof data.heading === 'string' && (
                <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900 text-balance">
                  {data.heading}
                </h2>
              )}
              {typeof data.body === 'string' && (
                <p className="mt-4 text-base text-slate-600 leading-relaxed">{data.body}</p>
              )}
            </div>
          </div>
        </section>
      );
    }

    case 'image_gallery': {
      const ids = Array.isArray(data.image_ids) ? (data.image_ids as string[]) : [];
      const assets = ids.map((id) => findMedia(context.media, id)).filter(Boolean) as MediaAsset[];
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-12 border-t border-slate-200">
          {typeof data.heading === 'string' && data.heading && (
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-slate-900 mb-6">
              {data.heading}
            </h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {assets.map((asset) => (
              <figure key={asset.id} className="space-y-2">
                <ResponsiveImage
                  src={asset.url}
                  alt={asset.alt_text}
                  aspectClassName="aspect-[4/3] rounded-lg border border-slate-200"
                />
                {asset.caption && <figcaption className="text-xs text-slate-500">{asset.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      );
    }

    case 'project_grid': {
      const limit = typeof data.limit === 'number' ? data.limit : 3;
      const items = context.projects.slice(0, limit);
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-14 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900">
                {String(data.heading || 'Selected Work')}
              </h2>
              {typeof data.subheading === 'string' && (
                <p className="mt-1.5 text-sm text-slate-600">{data.subheading}</p>
              )}
            </div>
            <Link to="/work" className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap">
              View all projects →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {items.map((proj) => {
              const cover = findMedia(context.media, proj.cover_media_id);
              return (
                <article key={proj.id} className="group flex flex-col">
                  <Link to={`/work/${proj.slug}`} className="block overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <ResponsiveImage
                      src={cover?.url}
                      alt={cover?.alt_text || proj.title}
                      aspectClassName="aspect-[4/3] transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </Link>
                  <div className="mt-4">
                    <p className="text-xs text-slate-500">
                      {proj.category_name} · {proj.period}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                      <Link to={`/work/${proj.slug}`} className="hover:text-blue-700 transition-colors">
                        {proj.title}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{proj.summary}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      );
    }

    case 'service_grid': {
      const limit = typeof data.limit === 'number' ? data.limit : 3;
      const items = context.services.slice(0, limit);
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-14 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900">
                {String(data.heading || 'Services')}
              </h2>
              {typeof data.subheading === 'string' && (
                <p className="mt-1.5 text-sm text-slate-600">{data.subheading}</p>
              )}
            </div>
            <Link to="/services" className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap">
              All services →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {items.map((svc, index) => (
              <div key={svc.id} className="rounded-lg border border-slate-200 bg-white p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    0{index + 1}. {svc.category_name}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900">{svc.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{svc.summary}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to={svc.detail_enabled ? `/services/${svc.slug}` : `/contact?service=${svc.id}`}
                    className="text-sm font-medium text-blue-700 hover:text-blue-800"
                  >
                    {svc.detail_enabled ? 'View scope →' : 'Enquire →'}
                  </Link>
                  {svc.show_price && typeof svc.price_cents === 'number' && (
                    <span className="text-xs font-medium text-slate-700 tabular-nums">
                      From {formatMoney(svc.price_cents, svc.currency)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'featured_products': {
      const limit = typeof data.limit === 'number' ? data.limit : 3;
      const items = context.products.slice(0, limit);
      if (items.length === 0) return null;
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-14 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900">
                {String(data.heading || 'Editions & Shop')}
              </h2>
              {typeof data.subheading === 'string' && (
                <p className="mt-1.5 text-sm text-slate-600">{data.subheading}</p>
              )}
            </div>
            <Link to="/shop" className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap">
              Visit shop →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {items.map((prod) => {
              const img = findMedia(context.media, prod.media_ids[0]);
              return (
                <article key={prod.id} className="group flex flex-col">
                  <Link to={`/shop/${prod.slug}`} className="block overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <ResponsiveImage
                      src={img?.url}
                      alt={img?.alt_text || prod.title}
                      aspectClassName="aspect-[4/3] transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </Link>
                  <div className="mt-4">
                    <p className="text-xs text-slate-500">
                      {prod.category_name} · {prod.product_type === 'digital' ? 'Digital' : 'Physical'}
                    </p>
                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900">
                        <Link to={`/shop/${prod.slug}`} className="hover:text-blue-700">
                          {prod.title}
                        </Link>
                      </h3>
                      <span className="text-sm font-medium text-slate-900 tabular-nums shrink-0">
                        {formatMoney(prod.price_cents, prod.currency)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      );
    }

    case 'statistics': {
      const items = Array.isArray(data.items)
        ? (data.items as Array<{ label: string; value: string; note?: string }>)
        : [];
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-12 border-t border-slate-200">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((stat, idx) => (
              <div key={idx} className="border-t border-slate-300 pt-4">
                <p className="text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">{stat.value}</p>
                <p className="mt-1 text-sm font-medium text-slate-700">{stat.label}</p>
                {stat.note && <p className="mt-0.5 text-xs text-slate-500">{stat.note}</p>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'timeline': {
      const items = Array.isArray(data.items)
        ? (data.items as Array<{ period: string; title: string; detail: string }>)
        : [];
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-12 border-t border-slate-200">
          {typeof data.heading === 'string' && (
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-slate-900 mb-6">
              {data.heading}
            </h2>
          )}
          <ol className="space-y-6 border-t border-slate-200 pt-6">
            {items.map((entry, idx) => (
              <li key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6">
                <span className="md:col-span-3 text-xs font-mono text-slate-500 tabular-nums">{entry.period}</span>
                <div className="md:col-span-9">
                  <p className="text-base font-semibold text-slate-900">{entry.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{entry.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      );
    }

    case 'testimonial': {
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-12 border-t border-slate-200">
          <blockquote className="max-w-3xl">
            <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl italic text-slate-900 leading-snug">
              “{String(data.quote || '')}”
            </p>
            <footer className="mt-4 text-sm text-slate-600">
              {String(data.author || '')}
              {typeof data.role === 'string' && data.role ? ` · ${data.role}` : ''}
            </footer>
          </blockquote>
        </section>
      );
    }

    case 'video_embed': {
      const url = typeof data.url === 'string' ? data.url : '';
      const allowed = isAllowedVideoEmbedUrl(url);
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-12 border-t border-slate-200">
          {typeof data.heading === 'string' && (
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-slate-900 mb-4">
              {data.heading}
            </h2>
          )}
          {allowed ? (
            <div className="aspect-video overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
              <iframe
                src={url}
                title={String(data.heading || 'Embedded video')}
                className="h-full w-full"
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Video embed URL is not on the approved domain allow-list (YouTube or Vimeo HTTPS only).
            </div>
          )}
        </section>
      );
    }

    case 'call_to_action': {
      return (
        <section className="mx-auto max-w-[1200px] px-6 py-14 border-t border-slate-200">
          <div className="rounded-lg border border-slate-200 bg-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900">
                {String(data.heading || '')}
              </h2>
              {typeof data.body === 'string' && (
                <p className="mt-2 text-sm sm:text-base text-slate-600">{data.body}</p>
              )}
            </div>
            {typeof data.button_label === 'string' && typeof data.button_href === 'string' && (
              <Link to={data.button_href} className="shrink-0">
                <Button size="lg">
                  {data.button_label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            )}
          </div>
        </section>
      );
    }

    case 'divider_spacer': {
      return (
        <div className="mx-auto max-w-[1200px] px-6 py-6" aria-hidden="true">
          <hr className="border-slate-200" />
        </div>
      );
    }

    default: {
      if (!context.isAdminPreview) return null;
      return (
        <div className="mx-auto max-w-[1200px] px-6 py-4">
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Unsupported block schema: {block.type}</p>
              <p className="text-xs mt-0.5">
                This block uses schema v{block.schema_version}, which is not yet mapped in this frontend build.
              </p>
            </div>
          </div>
        </div>
      );
    }
  }
};
